import { ClientMessage, ServerMessage } from 'types/websocket';

type MessageHandler = (message: ServerMessage) => void;

export class VoiceWebSocketClient {
  private ws: WebSocket | null = null;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private sessionId: string;
  private url: string;
  private isIntentionallyClosed = false;

  constructor(url: string, sessionId: string) {
    this.url = url;
    this.sessionId = sessionId;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = `${this.url}?session=${this.sessionId}`;
        this.ws = new WebSocket(wsUrl);
        this.isIntentionallyClosed = false;

        this.ws.onopen = () => {
          console.log('[WebSocket] Connected');
          this.reconnectAttempts = 0;
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event);
        };

        this.ws.onerror = (error) => {
          console.error('[WebSocket] Error:', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[WebSocket] Connection closed');
          if (!this.isIntentionallyClosed) {
            this.attemptReconnect();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `[WebSocket] Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`
      );

      setTimeout(() => {
        this.connect().catch((error) => {
          console.error('[WebSocket] Reconnection failed:', error);
        });
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('[WebSocket] Max reconnection attempts reached');
      this.emit({
        type: 'error',
        message: 'Connection lost. Please refresh the page.',
        code: 'MAX_RECONNECT_ATTEMPTS',
        sessionId: this.sessionId,
      });
    }
  }

  private handleMessage(event: MessageEvent) {
    try {
      const message: ServerMessage = JSON.parse(event.data);
      console.log('[WebSocket] Received:', message.type);

      // Call handlers registered for this message type
      const handlers = this.messageHandlers.get(message.type) || [];
      handlers.forEach((handler) => handler(message));

      // Call handlers registered for all messages
      const allHandlers = this.messageHandlers.get('*') || [];
      allHandlers.forEach((handler) => handler(message));
    } catch (error) {
      console.error('[WebSocket] Failed to parse message:', error);
    }
  }

  on(messageType: string, handler: MessageHandler) {
    if (!this.messageHandlers.has(messageType)) {
      this.messageHandlers.set(messageType, []);
    }
    this.messageHandlers.get(messageType)!.push(handler);
  }

  off(messageType: string, handler: MessageHandler) {
    const handlers = this.messageHandlers.get(messageType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  send(message: Omit<ClientMessage, 'sessionId'>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const fullMessage = { ...message, sessionId: this.sessionId };

      // Handle binary data (audio chunks)
      if (message.type === 'audio_chunk' && message.data instanceof Blob) {
        message.data.arrayBuffer().then((buffer) => {
          const fullMessageWithBuffer = {
            ...message,
            data: Array.from(new Uint8Array(buffer)),
            sessionId: this.sessionId
          };
          this.ws!.send(JSON.stringify(fullMessageWithBuffer));
        });
      } else {
        this.ws.send(JSON.stringify(fullMessage));
      }
    } else {
      console.warn('[WebSocket] Cannot send message, connection not open');
    }
  }

  sendAudioChunk(chunk: Blob) {
    this.send({
      type: 'audio_chunk',
      data: chunk,
    });
  }

  sendTextCommand(text: string) {
    this.send({
      type: 'text_command',
      text,
    });
  }

  sendModifierSelection(modifierId: string, variantId: string) {
    this.send({
      type: 'modifier_selected',
      modifierId,
      variantId,
    });
  }

  disconnect() {
    this.isIntentionallyClosed = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.messageHandlers.clear();
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private emit(message: ServerMessage) {
    const handlers = this.messageHandlers.get(message.type) || [];
    handlers.forEach((handler) => handler(message));
  }
}

export function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
