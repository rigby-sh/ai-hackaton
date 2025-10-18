export class AudioPlayer {
  private audioContext: AudioContext | null = null
  private currentSource: AudioBufferSourceNode | null = null
  private isPlaying = false
  private onEndedCallback: (() => void) | null = null
  private audioQueue: ArrayBuffer[] = []
  private isProcessingQueue = false
  private onQueueCompleteCallback: (() => void) | null = null

  constructor() {
    // Initialize AudioContext lazily to avoid autoplay restrictions
    this.initAudioContext()
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)()
      console.log("[AudioPlayer] AudioContext initialized")
    } catch (error) {
      console.error("[AudioPlayer] Failed to initialize AudioContext:", error)
    }
  }

  async play(
    audioData: ArrayBuffer | string,
    onEnded?: () => void
  ): Promise<void> {
    try {
      if (!this.audioContext) {
        this.initAudioContext()
      }

      // Resume AudioContext if suspended (required by some browsers)
      if (this.audioContext!.state === "suspended") {
        await this.audioContext!.resume()
      }

      // Stop any currently playing audio
      this.stop()

      // Convert base64 string to ArrayBuffer if needed
      let buffer: ArrayBuffer
      if (typeof audioData === "string") {
        buffer = this.base64ToArrayBuffer(audioData)
      } else {
        buffer = audioData
      }

      // Decode audio data
      const audioBuffer = await this.audioContext!.decodeAudioData(buffer)
      console.log(
        "[AudioPlayer] Audio decoded:",
        audioBuffer.duration.toFixed(2),
        "seconds"
      )

      // Create and configure source
      this.currentSource = this.audioContext!.createBufferSource()
      this.currentSource.buffer = audioBuffer
      this.currentSource.connect(this.audioContext!.destination)

      this.onEndedCallback = onEnded || null

      // Handle playback end
      return new Promise((resolve, reject) => {
        this.currentSource!.onended = () => {
          console.log("[AudioPlayer] Playback ended")
          this.isPlaying = false
          this.currentSource = null
          if (this.onEndedCallback) {
            this.onEndedCallback()
          }
          resolve()
        }

        try {
          this.currentSource!.start(0)
          this.isPlaying = true
          console.log("[AudioPlayer] Playback started")
        } catch (error) {
          console.error("[AudioPlayer] Failed to start playback:", error)
          this.isPlaying = false
          reject(error)
        }
      })
    } catch (error) {
      console.error("[AudioPlayer] Failed to play audio:", error)
      this.isPlaying = false
      throw error
    }
  }

  stop() {
    if (this.currentSource) {
      try {
        this.currentSource.stop()
        this.currentSource.disconnect()
      } catch (error) {
        // Source might already be stopped
        console.warn("[AudioPlayer] Error stopping source:", error)
      }
      this.currentSource = null
    }
    this.isPlaying = false
    console.log("[AudioPlayer] Stopped")
  }

  pause() {
    // Note: Web Audio API doesn't support pause/resume directly
    // We would need to track the current time and restart from that position
    // For simplicity, we'll just stop
    console.warn("[AudioPlayer] Pause not implemented, stopping instead")
    this.stop()
  }

  getIsPlaying(): boolean {
    return this.isPlaying
  }

  hasActiveAudio(): boolean {
    return this.isPlaying || this.isProcessingQueue || this.audioQueue.length > 0
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    // Remove data URL prefix if present
    const base64String = base64.replace(/^data:audio\/[a-z]+;base64,/, "")

    const binaryString = atob(base64String)
    const bytes = new Uint8Array(binaryString.length)

    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    return bytes.buffer
  }

  async setVolume(volume: number) {
    if (!this.audioContext) {
      return
    }

    // Volume should be between 0 and 1
    const clampedVolume = Math.max(0, Math.min(1, volume))

    // Note: For proper volume control, we'd need to use a GainNode
    // This is a simplified version
    console.log("[AudioPlayer] Volume control not fully implemented")
  }

  // Add audio chunk to queue and process
  async queueAudio(audioData: ArrayBuffer): Promise<void> {
    console.log(
      `[AudioPlayer] Queueing audio chunk (${audioData.byteLength} bytes)`
    )
    this.audioQueue.push(audioData)

    // Start processing if not already processing
    if (!this.isProcessingQueue) {
      await this.processQueue()
    }
  }

  // Process queued audio chunks sequentially
  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.audioQueue.length === 0) {
      return
    }

    this.isProcessingQueue = true

    while (this.audioQueue.length > 0) {
      const audioData = this.audioQueue.shift()!

      try {
        await this.play(audioData)
      } catch (error) {
        console.error("[AudioPlayer] Error playing queued audio:", error)
      }
    }

    this.isProcessingQueue = false
    console.log("[AudioPlayer] Queue processing complete")
    
    // Notify that all audio has finished
    if (this.onQueueCompleteCallback) {
      this.onQueueCompleteCallback()
    }
  }

  setOnQueueComplete(callback: (() => void) | null): void {
    this.onQueueCompleteCallback = callback
  }

  // Clear the audio queue
  clearQueue(): void {
    this.audioQueue = []
    this.stop()
    this.isProcessingQueue = false
    console.log("[AudioPlayer] Queue cleared")
    
    // Notify that audio was cleared (so status can be updated)
    if (this.onQueueCompleteCallback) {
      this.onQueueCompleteCallback()
    }
  }

  dispose() {
    this.clearQueue()
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    console.log("[AudioPlayer] Disposed")
  }

  static isSupported(): boolean {
    return !!(window.AudioContext || (window as any).webkitAudioContext)
  }
}

// Utility class for playing simple audio files (alternative to AudioPlayer)
export class SimpleAudioPlayer {
  private audio: HTMLAudioElement | null = null

  async play(audioData: string | Blob, onEnded?: () => void): Promise<void> {
    try {
      this.stop()

      let audioUrl: string

      if (typeof audioData === "string") {
        // If it's a base64 string, use it directly
        audioUrl = audioData.startsWith("data:")
          ? audioData
          : `data:audio/mp3;base64,${audioData}`
      } else {
        // If it's a Blob, create object URL
        audioUrl = URL.createObjectURL(audioData)
      }

      this.audio = new Audio(audioUrl)

      if (onEnded) {
        this.audio.onended = onEnded
      }

      await this.audio.play()
      console.log("[SimpleAudioPlayer] Playing audio")
    } catch (error) {
      console.error("[SimpleAudioPlayer] Failed to play:", error)
      throw error
    }
  }

  stop() {
    if (this.audio) {
      this.audio.pause()
      this.audio.currentTime = 0
      this.audio = null
    }
  }

  getIsPlaying(): boolean {
    return this.audio ? !this.audio.paused : false
  }
}
