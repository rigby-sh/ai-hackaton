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

  return (
    <div className="fixed bottom-32 z-50 flex flex-col items-center" style={{ left: 'calc(50% - 200px)' }}>
      {/* Status Label */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mb-8 px-6 py-2 bg-white rounded-full shadow-lg"
          >
            <span className="text-sm font-semibold text-slate-900">
              {status === "listening" && "Listening..."}
              {status === "processing" && "Processing..."}
              {status === "speaking" && "Speaking..."}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Orb Button */}
      <motion.button
        onClick={isRecording ? handleStop : handleStart}
        disabled={status === "connecting"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative group"
      >
        {/* Outer Ring - Animated when active */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="absolute inset-0 -m-4"
            >
              <div className="w-full h-full rounded-full border-4 border-gold-500 animate-pulse-ring" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Button */}
        <motion.div
          animate={isActive ? { boxShadow: "0 0 40px rgba(212, 175, 55, 0.8)" } : {}}
          className={`
            w-32 h-32 rounded-full flex items-center justify-center
            transition-all duration-300
            ${isActive 
              ? 'bg-gradient-to-br from-gold-400 to-gold-600' 
              : 'bg-gradient-to-br from-gold-500 to-gold-700 hover:from-gold-400 hover:to-gold-600'
            }
            ${status === "connecting" ? 'opacity-50 cursor-not-allowed' : ''}
            shadow-2xl
          `}
        >
          {/* Icon */}
          <svg 
            className="w-16 h-16 text-white" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            {isRecording ? (
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10h6v4H9v-4z"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            )}
          </svg>
        </motion.div>

        {/* Pulse Effect for Active State */}
        {isActive && (
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-gold-500"
          />
        )}
      </motion.button>

      {/* Helper Text */}
      <AnimatePresence>
        {!isActive && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 text-center"
          >
            <p className="text-white text-lg font-medium">
              {status === "connecting" ? "Connecting..." : "Tap to Order"}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              Voice ordering made easy
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-4 px-4 py-2 bg-red-500 text-white text-sm rounded-lg shadow-lg"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
