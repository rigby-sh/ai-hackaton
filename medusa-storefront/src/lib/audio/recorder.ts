export interface AudioRecorderConfig {
  sampleRate?: number;
  channelCount?: number;
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
  autoGainControl?: boolean;
  chunkInterval?: number; // milliseconds
}

export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private config: Required<AudioRecorderConfig>;
  private onDataAvailableCallback: ((chunk: Blob) => void) | null = null;
  private onErrorCallback: ((error: Error) => void) | null = null;

  constructor(config: AudioRecorderConfig = {}) {
    this.config = {
      sampleRate: config.sampleRate || 16000,
      channelCount: config.channelCount || 1,
      echoCancellation: config.echoCancellation ?? true,
      noiseSuppression: config.noiseSuppression ?? true,
      autoGainControl: config.autoGainControl ?? true,
      chunkInterval: config.chunkInterval || 250,
    };
  }

  async start(
    onDataAvailable: (chunk: Blob) => void,
    onError?: (error: Error) => void
  ): Promise<void> {
    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: this.config.sampleRate,
          channelCount: this.config.channelCount,
          echoCancellation: this.config.echoCancellation,
          noiseSuppression: this.config.noiseSuppression,
          autoGainControl: this.config.autoGainControl,
        },
      });

      console.log('[AudioRecorder] Microphone access granted');

      // Determine the best available MIME type
      const mimeType = this.getSupportedMimeType();
      console.log('[AudioRecorder] Using MIME type:', mimeType);

      // Create MediaRecorder
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType,
      });

      this.onDataAvailableCallback = onDataAvailable;
      this.onErrorCallback = onError || null;

      // Handle data available event
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          console.log('[AudioRecorder] Chunk size:', event.data.size, 'bytes');
          if (this.onDataAvailableCallback) {
            this.onDataAvailableCallback(event.data);
          }
        }
      };

      // Handle errors
      this.mediaRecorder.onerror = (event) => {
        const error = new Error(
          `MediaRecorder error: ${(event as any).error?.message || 'Unknown error'}`
        );
        console.error('[AudioRecorder] Error:', error);
        if (this.onErrorCallback) {
          this.onErrorCallback(error);
        }
      };

      // Handle recording stop
      this.mediaRecorder.onstop = () => {
        console.log('[AudioRecorder] Recording stopped');
      };

      // Start recording with chunks at specified interval
      this.mediaRecorder.start(this.config.chunkInterval);
      console.log('[AudioRecorder] Recording started');
    } catch (error) {
      const err =
        error instanceof Error
          ? error
          : new Error('Failed to start audio recording');
      console.error('[AudioRecorder] Failed to start:', err);
      if (this.onErrorCallback) {
        this.onErrorCallback(err);
      }
      throw err;
    }
  }

  stop() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      console.log('[AudioRecorder] Stopping recording');
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        track.stop();
        console.log('[AudioRecorder] Stopped track:', track.kind);
      });
      this.stream = null;
    }

    this.mediaRecorder = null;
    this.onDataAvailableCallback = null;
    this.onErrorCallback = null;
  }

  pause() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
      console.log('[AudioRecorder] Recording paused');
    }
  }

  resume() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
      console.log('[AudioRecorder] Recording resumed');
    }
  }

  isRecording(): boolean {
    return this.mediaRecorder !== null && this.mediaRecorder.state === 'recording';
  }

  getState(): RecordingState | null {
    return this.mediaRecorder?.state || null;
  }

  private getSupportedMimeType(): string {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
      'audio/mp4',
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }

    console.warn('[AudioRecorder] No preferred MIME type supported, using default');
    return '';
  }

  static async checkMicrophonePermission(): Promise<PermissionState> {
    try {
      const result = await navigator.permissions.query({
        name: 'microphone' as PermissionName,
      });
      return result.state;
    } catch (error) {
      console.warn('[AudioRecorder] Could not check microphone permission:', error);
      return 'prompt';
    }
  }

  static isSupported(): boolean {
    return !!(
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia &&
      window.MediaRecorder
    );
  }
}
