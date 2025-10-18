import { Cart } from "./cart"
import { CustomizationRequest, VoiceStatus } from "./voice"

// Messages from Frontend → Backend
export type ClientMessage =
  | AudioChunkMessage
  | TextCommandMessage
  | ModifierSelectedMessage

export interface AudioChunkMessage {
  type: "audio_chunk"
  data: ArrayBuffer | Blob | number[]
  sessionId: string
}

export interface TextCommandMessage {
  type: "text_command"
  text: string
  sessionId: string
}

export interface ModifierSelectedMessage {
  type: "modifier_selected"
  modifierId: string
  variantId: string
  sessionId: string
}

// Messages from Backend → Frontend
export type ServerMessage =
  | AudioResponseMessage
  | TranscriptMessage
  | TranscriptionMessage
  | CartUpdateMessage
  | CustomizationRequestMessage
  | ProductHighlightMessage
  | SessionStatusMessage
  | AgentResponseMessage
  | AudioStreamStartMessage
  | AudioChunkMetaMessage
  | AudioStreamEndMessage
  | ErrorMessage

export interface AudioResponseMessage {
  type: "audio_response"
  audio: string // base64 encoded audio
  sessionId: string
}

export interface TranscriptMessage {
  type: "transcript"
  userText: string
  assistantText: string
  timestamp: number
  sessionId: string
}

export interface TranscriptionMessage {
  type: "transcription"
  transcription: string
  sessionId: string
}

export interface CartUpdateMessage {
  type: "cart_update"
  cart: Cart
  sessionId: string
}

export interface CustomizationRequestMessage {
  type: "customization_request"
  data: CustomizationRequest
  sessionId: string
}

export interface ProductHighlightMessage {
  type: "product_highlight"
  productId: string
  sessionId: string
}

export interface SessionStatusMessage {
  type: "session_status"
  status: VoiceStatus
  sessionId: string
}

export interface AgentResponseMessage {
  type: "agent_response"
  data: {
    text: string
    uiActions?: {
      updateCart?: {
        cartId: string
      }
      [key: string]: any
    }
  }
  sessionId: string
}

export interface AudioStreamStartMessage {
  type: "audio_stream_start"
  totalChunks: number
}

export interface AudioChunkMetaMessage {
  type: "audio_chunk_meta"
  chunkIndex: number
  totalChunks: number
  text: string
}

export interface AudioStreamEndMessage {
  type: "audio_stream_end"
}

export interface ErrorMessage {
  type: "error"
  message: string
  code?: string
  sessionId: string
}
