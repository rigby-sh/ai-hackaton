import { ClientMessage, ServerMessage } from "types/websocket"
import { getCartId } from "../util/get-cart-id"
import { removeClientCookie, setClientCookie } from "../util/client-cookies"
import { refreshCart } from "../data/voice-cart"

type MessageHandler = (message: ServerMessage) => void

export class VoiceWebSocketClient {
  private ws: WebSocket | null = null
  private messageHandlers: Map<string, MessageHandler[]> = new Map()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private sessionId: string
  private url: string
  private isIntentionallyClosed = false
  private audioChunks: Blob[] = []
  private chunkAccumulationTimer: NodeJS.Timeout | null = null
  private readonly ACCUMULATION_INTERVAL = 2000 // 2 seconds

  constructor(url: string, sessionId: string) {
    this.url = url
    this.sessionId = sessionId
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Send existing cart_id if available (cart persists across reconnections)
        const existingCartId = getCartId()
        let wsUrl = `${this.url}?session=${this.sessionId}`
        if (existingCartId) {
          wsUrl += `&cart_id=${existingCartId}`
          console.log('[WebSocket] Reconnecting with existing cart:', existingCartId)
        } else {
          console.log('[WebSocket] Connecting without cart_id - backend will create new cart')
        }
        
        this.ws = new WebSocket(wsUrl)
        this.ws.binaryType = "arraybuffer" // Handle binary data as ArrayBuffer
        this.isIntentionallyClosed = false

        this.ws.onopen = () => {
          console.log("[WebSocket] Connected")
          this.reconnectAttempts = 0
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.handleMessage(event)
        }

        this.ws.onerror = (error) => {
          console.error("[WebSocket] Error:", error)
          reject(error)
        }

        this.ws.onclose = () => {
          console.log("[WebSocket] Connection closed")
          if (!this.isIntentionallyClosed) {
            this.attemptReconnect()
          }
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(
        `[WebSocket] Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`
      )

      setTimeout(() => {
        this.connect().catch((error) => {
          console.error("[WebSocket] Reconnection failed:", error)
        })
      }, this.reconnectDelay * this.reconnectAttempts)
    } else {
      console.error("[WebSocket] Max reconnection attempts reached")
      this.emit({
        type: "error",
        message: "Connection lost. Please refresh the page.",
        code: "MAX_RECONNECT_ATTEMPTS",
        sessionId: this.sessionId,
      })
    }
  }

  private lastMessageType: string | null = null

  private handleMessage(event: MessageEvent) {
    // Check if message is binary (audio data)
    if (event.data instanceof ArrayBuffer) {
      const byteLength = event.data.byteLength
      console.log(
        `[WebSocket] Received binary audio chunk (${byteLength} bytes)`
      )

      // Call handlers registered for audio chunk
      const audioHandlers = this.messageHandlers.get("audio_chunk_binary") || []
      audioHandlers.forEach((handler) =>
        handler({
          type: "audio_chunk_binary",
          data: event.data,
          sessionId: this.sessionId,
        } as any)
      )
      return
    }

    // Handle JSON messages
    try {
      const data: any = JSON.parse(event.data)
      
      // Log all WebSocket messages for debugging
      console.log('[WebSocket] Raw message received:', JSON.stringify(data, null, 2))
      
      // Handle initial cart ID from backend
      if ('cartId' in data && typeof data.cartId === 'string') {
        console.log('[WebSocket] Received initial cart ID:', data.cartId)
        setClientCookie('_medusa_cart_id', data.cartId, 7)
        console.log('[WebSocket] Cookie set, now reading it back:', getCartId())
        
        // Fetch the cart data to populate the store (pass cartId directly)
        refreshCart(data.cartId).then((cart) => {
          console.log('[WebSocket] Cart fetched, result:', cart)
          if (cart) {
            // Need to dynamically import to avoid circular dependency
            import('@lib/store/voice-store').then(({ useVoiceStore }) => {
              useVoiceStore.getState().updateCart(cart)
              console.log('[WebSocket] Cart updated in store')
            })
          }
        }).catch((error) => {
          console.error('[WebSocket] Failed to fetch cart:', error)
        })
        return
      }

      const message: ServerMessage = data
      console.log("[WebSocket] Received:", message.type)

      this.lastMessageType = message.type

      // Call handlers registered for this message type
      const handlers = this.messageHandlers.get(message.type) || []
      handlers.forEach((handler) => handler(message))

      // Call handlers registered for all messages
      const allHandlers = this.messageHandlers.get("*") || []
      allHandlers.forEach((handler) => handler(message))
    } catch (error) {
      console.error("[WebSocket] Failed to parse message:", error)
    }
  }

  on(messageType: string, handler: MessageHandler) {
    if (!this.messageHandlers.has(messageType)) {
      this.messageHandlers.set(messageType, [])
    }
    this.messageHandlers.get(messageType)!.push(handler)
  }

  off(messageType: string, handler: MessageHandler) {
    const handlers = this.messageHandlers.get(messageType)
    if (handlers) {
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const fullMessage = { ...message, sessionId: this.sessionId }
      this.ws.send(JSON.stringify(fullMessage))
    } else {
      console.warn("[WebSocket] Cannot send message, connection not open")
    }
  }

  sendAudioChunk(chunk: Blob) {
    // Accumulate chunks
    this.audioChunks.push(chunk)

    // Clear existing timer
    if (this.chunkAccumulationTimer) {
      clearTimeout(this.chunkAccumulationTimer)
    }

    // Set timer to send accumulated chunks after interval
    this.chunkAccumulationTimer = setTimeout(() => {
      this.flushAudioChunks()
    }, this.ACCUMULATION_INTERVAL)
  }

  private async flushAudioChunks() {
    if (this.audioChunks.length === 0) return

    // Combine all accumulated chunks into one Blob
    const combinedBlob = new Blob(this.audioChunks, {
      type: this.audioChunks[0].type,
    })
    console.log(
      `[WebSocket] Sending accumulated audio: ${combinedBlob.size} bytes from ${this.audioChunks.length} chunks`
    )

    // Convert to array buffer and send
    const buffer = await combinedBlob.arrayBuffer()
    const uint8Array = new Uint8Array(buffer)

    this.send({
      type: "audio_chunk",
      data: Array.from(uint8Array),
    })

    // Clear accumulated chunks
    this.audioChunks = []
  }

  sendTextCommand(text: string) {
    this.send({
      type: "text_command",
      text,
    })
  }

  sendModifierSelection(modifierId: string, variantId: string) {
    this.send({
      type: "modifier_selected",
      modifierId,
      variantId,
    })
  }

  async reinitializeCart() {
    console.log('[WebSocket] Reinitializing cart...')
    
    // Call backend to get new cart_id
    const { reinitializeCartForWebsocket } = await import('@lib/data/voice-cart')
    const newCartId = await reinitializeCartForWebsocket()
    
    if (newCartId) {
      // Clear old cart cookie
      removeClientCookie('_medusa_cart_id')
      
      // Set new cart_id cookie
      setClientCookie('_medusa_cart_id', newCartId, 7)
      
      console.log('[WebSocket] Cart reinitialized with new ID:', newCartId)
      
      // Disconnect and reconnect with new cart_id
      const wasConnected = this.isConnected()
      if (wasConnected) {
        this.disconnect()
        await this.connect()
      }
      
      return newCartId
    }
    
    throw new Error('Failed to reinitialize cart')
  }

  disconnect() {
    this.isIntentionallyClosed = true

    // Flush any remaining audio chunks before disconnecting
    if (this.audioChunks.length > 0) {
      this.flushAudioChunks()
    }

    // Clear accumulation timer
    if (this.chunkAccumulationTimer) {
      clearTimeout(this.chunkAccumulationTimer)
      this.chunkAccumulationTimer = null
    }

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.messageHandlers.clear()
    this.audioChunks = []
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN
  }

  // Manually flush accumulated audio chunks
  forceFlushAudio() {
    if (this.chunkAccumulationTimer) {
      clearTimeout(this.chunkAccumulationTimer)
      this.chunkAccumulationTimer = null
    }
    this.flushAudioChunks()
  }

  private emit(message: ServerMessage) {
    const handlers = this.messageHandlers.get(message.type) || []
    handlers.forEach((handler) => handler(message))
  }
}

export function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
