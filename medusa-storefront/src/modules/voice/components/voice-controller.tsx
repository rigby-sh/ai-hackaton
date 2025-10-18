"use client"

import { useVoiceSession } from "@lib/hooks/useVoiceSession"
import { useVoiceStore } from "@lib/store/voice-store"
import { motion, AnimatePresence } from "framer-motion"

interface VoiceControllerProps {
  wsUrl?: string
  autoConnect?: boolean
}

export function VoiceController({
  wsUrl = "ws://localhost:8080",
  autoConnect = false,
}: VoiceControllerProps) {
  const { status, error, isConnected } = useVoiceStore()
  const { connect, startListening, stopListening, isRecording } =
    useVoiceSession({
      wsUrl,
      autoConnect,
      onError: (err) => {
        console.error("Voice session error:", err)
      },
    })

  const handleStart = async () => {
    if (!isConnected) {
      await connect()
    }
    await startListening()
  }

  const handleStop = () => {
    stopListening()
  }

  const isActive = isRecording || status === "processing" || status === "speaking"

  return null // Voice button is now rendered in VoiceTranscript header
}
