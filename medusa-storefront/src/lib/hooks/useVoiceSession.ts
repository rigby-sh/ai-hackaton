import { useEffect, useRef, useCallback } from "react"
import { useVoiceStore } from "../store/voice-store"
import { VoiceWebSocketClient, generateSessionId } from "../websocket/client"
import { AudioRecorder } from "../audio/recorder"
import { AudioPlayer } from "../audio/player"
import { refreshCart } from "../data/voice-cart"

interface UseVoiceSessionOptions {
  wsUrl: string
  autoConnect?: boolean
  onError?: (error: Error) => void
}

export function useVoiceSession({
  wsUrl,
  autoConnect = false,
  onError,
}: UseVoiceSessionOptions) {
  const wsClient = useRef<VoiceWebSocketClient | null>(null)
  const audioRecorder = useRef<AudioRecorder | null>(null)
  const audioPlayer = useRef<AudioPlayer | null>(null)

  const {
    sessionId,
    setSessionId,
    setConnected,
    setStatus,
    setError,
    addMessage,
    appendToLastMessage,
    updateCart,
    openCustomization,
    highlightProduct,
  } = useVoiceStore()

  // Initialize WebSocket client
  useEffect(() => {
    if (!sessionId) {
      setSessionId(generateSessionId())
      return
    }

    // Create WebSocket client
    wsClient.current = new VoiceWebSocketClient(wsUrl, sessionId)

    // Setup message handlers
    wsClient.current.on("audio_response", async (msg) => {
      if (msg.type === "audio_response") {
        try {
          setStatus("speaking")
          await audioPlayer.current?.play(msg.audio)
          setStatus("idle")
        } catch (error) {
          console.error("Failed to play audio:", error)
          setError("Failed to play audio response")
        }
      }
    })

    // Handle transcription (user's speech to text)
    wsClient.current.on("transcription", (msg: any) => {
      if (msg.type === "transcription") {
        console.log("[Voice Session] User said:", msg.transcription)
        setStatus("processing")

        // Add user's transcribed message to transcript
        addMessage({
          userText: msg.transcription,
          assistantText: "",
          timestamp: Date.now(),
        })
      }
    })

    // Handle audio stream start
    wsClient.current.on("audio_stream_start", async (msg: any) => {
      console.log(
        `[Voice Session] Audio stream starting (${msg.totalChunks} chunks)`
      )
      setStatus("speaking")
      audioPlayer.current?.clearQueue() // Clear any previous audio
      
      // Refresh cart data when audio starts (backend has processed the order)
      console.log('[Voice Session] Refreshing cart data...')
      try {
        const cart = await refreshCart()
        if (cart) {
          updateCart(cart)
          console.log('[Voice Session] Cart refreshed:', {
            items: cart.items.length,
            total: cart.total
          })
        }
      } catch (error) {
        console.error('[Voice Session] Failed to refresh cart:', error)
      }
    })

    // Handle audio chunk metadata - append text progressively
    wsClient.current.on("audio_chunk_meta", (msg: any) => {
      console.log(
        `[Voice Session] Audio chunk ${msg.chunkIndex + 1}/${
          msg.totalChunks
        }: "${msg.text}"`
      )

      // Append this sentence to the last message
      appendToLastMessage(msg.text + " ")
    })

    // Handle binary audio chunk data
    wsClient.current.on("audio_chunk_binary", async (msg: any) => {
      try {
        console.log(
          `[Voice Session] Queueing audio chunk (${msg.data.byteLength} bytes)`
        )
        // Queue the audio chunk for sequential playback
        await audioPlayer.current?.queueAudio(msg.data)
      } catch (error) {
        console.error("Failed to queue audio chunk:", error)
        setError("Failed to play audio response")
        setStatus("error")
      }
    })

    // Handle audio stream end (backend finished sending, but playback may continue)
    wsClient.current.on("audio_stream_end", () => {
      console.log("[Voice Session] Audio stream complete (backend finished sending)")
      // Don't set status to idle here - audio player will notify when queue is done
    })

    wsClient.current.on("transcript", (msg) => {
      if (msg.type === "transcript") {
        addMessage({
          userText: msg.userText,
          assistantText: msg.assistantText,
          timestamp: msg.timestamp,
        })
      }
    })

    wsClient.current.on("cart_update", (msg) => {
      if (msg.type === "cart_update") {
        updateCart(msg.cart)
      }
    })

    wsClient.current.on("customization_request", (msg) => {
      if (msg.type === "customization_request") {
        openCustomization(msg.data)
      }
    })

    wsClient.current.on("product_highlight", (msg) => {
      if (msg.type === "product_highlight") {
        highlightProduct(msg.productId)
        // Auto-clear highlight after 3 seconds
        setTimeout(() => highlightProduct(null), 3000)
      }
    })

    wsClient.current.on("session_status", (msg) => {
      if (msg.type === "session_status") {
        setStatus(msg.status)
      }
    })

    wsClient.current.on("error", (msg) => {
      if (msg.type === "error") {
        setError(msg.message)
        if (onError) {
          onError(new Error(msg.message))
        }
      }
    })

    // Connect if autoConnect is true
    if (autoConnect) {
      connect()
    }

    // Cleanup
    return () => {
      wsClient.current?.disconnect()
      audioRecorder.current?.stop()
      audioPlayer.current?.dispose()
    }
  }, [sessionId, wsUrl, autoConnect])

  // Initialize audio components
  useEffect(() => {
    audioRecorder.current = new AudioRecorder()
    audioPlayer.current = new AudioPlayer()

    // Set callback for when all audio finishes playing
    audioPlayer.current.setOnQueueComplete(() => {
      console.log('[Voice Session] All audio playback complete')
      setStatus('idle')
    })

    return () => {
      audioRecorder.current?.stop()
      audioPlayer.current?.dispose()
    }
  }, [setStatus])

  // Listen for completed cart and auto-reinitialize
  useEffect(() => {
    const handleCartCompleted = async () => {
      console.log('[Voice Session] Cart completed, auto-reinitializing...')
      try {
        const newCartId = await wsClient.current?.reinitializeCart()
        updateCart(null) // Clear local cart state
        
        // Fetch new cart data
        const cart = await refreshCart(newCartId)
        if (cart) {
          updateCart(cart)
          console.log('[Voice Session] New cart initialized after completion')
        }
      } catch (error) {
        console.error('[Voice Session] Failed to auto-reinitialize cart:', error)
        setError('Failed to create new cart')
      }
    }

    window.addEventListener('cart-completed', handleCartCompleted)

    return () => {
      window.removeEventListener('cart-completed', handleCartCompleted)
    }
  }, [updateCart, setError])

  const connect = useCallback(async () => {
    try {
      setStatus("connecting")
      await wsClient.current?.connect()
      setConnected(true)
      setStatus("idle")
      setError(null)
    } catch (error) {
      console.error("Failed to connect:", error)
      setError("Failed to connect to voice service")
      setStatus("error")
      if (onError) {
        onError(error as Error)
      }
    }
  }, [setConnected, setStatus, setError, onError])

  const disconnect = useCallback(() => {
    wsClient.current?.disconnect()
    setConnected(false)
    setStatus("idle")
  }, [setConnected, setStatus])

  const startListening = useCallback(async () => {
    try {
      if (!wsClient.current?.isConnected()) {
        await connect()
      }

      await audioRecorder.current?.start(
        (chunk) => {
          wsClient.current?.sendAudioChunk(chunk)
        },
        (error) => {
          console.error("Audio recording error:", error)
          setError("Microphone error: " + error.message)
          setStatus("error")
        }
      )

      setStatus("listening")
    } catch (error) {
      console.error("Failed to start listening:", error)
      setError("Failed to access microphone")
      setStatus("error")
      if (onError) {
        onError(error as Error)
      }
    }
  }, [connect, setStatus, setError, onError])

  const stopListening = useCallback(() => {
    // Flush any remaining audio chunks before stopping
    wsClient.current?.forceFlushAudio()
    audioRecorder.current?.stop()
    setStatus("idle")
  }, [setStatus])

  const sendTextCommand = useCallback(
    (text: string) => {
      if (wsClient.current?.isConnected()) {
        wsClient.current.sendTextCommand(text)
        setStatus("processing")
      } else {
        console.warn("WebSocket not connected")
      }
    },
    [setStatus]
  )

  const sendModifierSelection = useCallback(
    (modifierId: string, variantId: string) => {
      if (wsClient.current?.isConnected()) {
        wsClient.current.sendModifierSelection(modifierId, variantId)
      } else {
        console.warn("WebSocket not connected")
      }
    },
    []
  )

  const reinitializeCart = useCallback(async () => {
    try {
      const newCartId = await wsClient.current?.reinitializeCart()
      updateCart(null) // Clear local cart state
      
      // Fetch new cart data
      const cart = await refreshCart(newCartId)
      if (cart) {
        updateCart(cart)
      }
      
      return newCartId
    } catch (error) {
      console.error('Failed to reinitialize cart:', error)
      setError('Failed to create new cart')
      throw error
    }
  }, [updateCart, setError])

  const skipAudio = useCallback(() => {
    console.log('[Voice Session] Skipping audio playback')
    audioPlayer.current?.clearQueue()
    setStatus('idle')
  }, [setStatus])

  return {
    connect,
    disconnect,
    startListening,
    stopListening,
    sendTextCommand,
    sendModifierSelection,
    reinitializeCart,
    skipAudio,
    isRecording: audioRecorder.current?.isRecording() ?? false,
    isPlaying: audioPlayer.current?.getIsPlaying() ?? false,
    isConnected: wsClient.current?.isConnected() ?? false,
  }
}
