"use client"

import { useVoiceStore } from "@lib/store/voice-store"
import { useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"

export function VoiceTranscript() {
  const transcript = useVoiceStore((state) => state.transcript)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [transcript])

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <div className="p-6 border-b-2 border-gold-500/30 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50" />
            <h3 className="text-xl font-bold text-white">Conversation</h3>
          </div>
          {transcript.length > 0 && (
            <button
              onClick={() => useVoiceStore.getState().clearTranscript()}
              className="text-slate-400 hover:text-white transition-colors text-sm px-3 py-1.5 rounded-lg hover:bg-slate-700/50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages Container - Scrollable */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800"
        style={{ 
          maxHeight: '100%',
          scrollBehavior: 'smooth'
        }}
      >
        {transcript.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-center px-4"
          >
            <div className="w-16 h-16 mb-4 rounded-full bg-gold-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-slate-400 text-lg font-medium mb-2">
              Start Conversation
            </p>
            <p className="text-slate-500 text-sm">
              Tap the gold button below to begin ordering with your voice
            </p>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {transcript.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="space-y-3"
              >
                {/* User Message */}
                {message.userText && (
                  <div className="flex justify-end">
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      className="bg-gradient-to-br from-gold-500 to-gold-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[90%] shadow-lg"
                    >
                      <p className="text-sm font-medium leading-relaxed">
                        {message.userText}
                      </p>
                    </motion.div>
                  </div>
                )}

                {/* Assistant Message */}
                {message.assistantText && (
                  <div className="flex justify-start">
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      className="bg-white text-slate-900 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[90%] shadow-lg"
                    >
                      <p className="text-sm leading-relaxed">
                        {message.assistantText}
                      </p>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
