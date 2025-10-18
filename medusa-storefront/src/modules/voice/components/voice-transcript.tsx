"use client"

import { useVoiceStore } from "@lib/store/voice-store"
import { useVoiceSession } from "@lib/hooks/useVoiceSession"
import { useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function VoiceTranscript() {
  const transcript = useVoiceStore((state) => state.transcript)
  const { status, error } = useVoiceStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  
  const { connect, startListening, stopListening, isRecording, isConnected, reinitializeCart, skipAudio, isPlaying } =
    useVoiceSession({
      wsUrl: typeof window !== 'undefined' ? (process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080") : "",
      autoConnect: true,
      onError: (err) => {
        console.error("Voice session error:", err)
      },
    })

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [transcript])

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
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <div className="p-6 border-b-2 border-gold-500/30 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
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

        {/* Voice Control Button */}
        <div className="flex flex-col items-center gap-3">
          <motion.button
            onClick={isRecording ? handleStop : handleStart}
            disabled={status === "connecting"}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative group w-full"
          >
            {/* Outer Ring - Subtle glow when active */}
            <AnimatePresence>
              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 -m-1"
                >
                  <div className="w-full h-full rounded-2xl border-2 border-gold-500/50" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Button */}
            <motion.div
              animate={isActive ? { boxShadow: "0 0 20px rgba(212, 175, 55, 0.5)" } : {}}
              className={`
                w-full py-4 rounded-2xl flex items-center justify-center gap-3
                transition-all duration-300
                ${isActive 
                  ? 'bg-gradient-to-br from-gold-400 to-gold-600' 
                  : 'bg-gradient-to-br from-gold-500 to-gold-700 hover:from-gold-400 hover:to-gold-600'
                }
                ${status === "connecting" ? 'opacity-50 cursor-not-allowed' : ''}
                shadow-lg
              `}
            >
              {/* Icon */}
              <svg 
                className="w-8 h-8 text-white" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                {isRecording ? (
                  <path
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

              {/* Text */}
              <div className="flex flex-col items-start">
                <span className="text-white font-bold text-lg">
                  {status === "connecting" ? "Connecting..." : isActive ? "Listening..." : "Tap to Order"}
                </span>
                {!isActive && (
                  <span className="text-white/80 text-xs">
                    Voice ordering made easy
                  </span>
                )}
              </div>
            </motion.div>
          </motion.button>

          {/* Persistent Status and Controls */}
          <div className="w-full space-y-3">
            {/* Status Display - Always visible */}
            <div className="w-full px-4 py-3 bg-slate-800/50 rounded-lg border border-slate-600">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Status:</span>
                <div className="flex items-center gap-2">
                  {status === "idle" && (
                    <>
                      <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                      <span className="text-sm font-medium text-slate-300">Ready</span>
                    </>
                  )}
                  {status === "connecting" && (
                    <>
                      <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-yellow-300">Connecting...</span>
                    </>
                  )}
                  {status === "listening" && (
                    <>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-300">🎤 Listening</span>
                    </>
                  )}
                  {status === "processing" && (
                    <>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-blue-300">⚙️ Processing</span>
                    </>
                  )}
                  {status === "speaking" && (
                    <>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-purple-300">🔊 Speaking</span>
                    </>
                  )}
                  {status === "error" && (
                    <>
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-sm font-medium text-red-300">Error</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Skip Button - Always visible, disabled when not speaking */}
            <motion.button
              onClick={skipAudio}
              disabled={status !== "speaking"}
              whileHover={status === "speaking" ? { scale: 1.02 } : {}}
              whileTap={status === "speaking" ? { scale: 0.98 } : {}}
              className={`
                w-full px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2
                ${status === "speaking" 
                  ? 'bg-slate-700 hover:bg-slate-600 text-white cursor-pointer shadow-lg' 
                  : 'bg-slate-800/30 text-slate-500 cursor-not-allowed border border-slate-700/50'
                }
              `}
            >
              <svg 
                className="w-4 h-4" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M13 5l7 7-7 7M5 5l7 7-7 7" 
                />
              </svg>
              {status === "speaking" ? "Skip Audio" : "Skip (Not Playing)"}
            </motion.button>
          </div>

          {/* Error Display */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full px-4 py-2 bg-red-500/20 border border-red-500 text-red-200 text-sm rounded-lg text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>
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
              Tap the "Tap to Order" button above to begin ordering with your voice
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
                      <div className="text-sm leading-relaxed prose prose-sm prose-slate max-w-none">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            // Style headers
                            h1: ({ node, ...props }) => <h1 className="text-lg font-bold mt-2 mb-1" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-base font-bold mt-2 mb-1" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-sm font-bold mt-1 mb-1" {...props} />,
                            // Style lists
                            ul: ({ node, ...props }) => <ul className="list-disc list-inside my-2 space-y-1" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal list-inside my-2 space-y-1" {...props} />,
                            li: ({ node, ...props }) => <li className="ml-2" {...props} />,
                            // Style code
                            code: ({ node, inline, ...props }: any) => 
                              inline ? (
                                <code className="bg-slate-200 px-1 py-0.5 rounded text-xs font-mono" {...props} />
                              ) : (
                                <code className="block bg-slate-200 p-2 rounded text-xs font-mono my-2 overflow-x-auto" {...props} />
                              ),
                            // Style links
                            a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" {...props} />,
                            // Style paragraphs
                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                            // Style strong/bold
                            strong: ({ node, ...props }) => <strong className="font-bold" {...props} />,
                            // Style emphasis/italic
                            em: ({ node, ...props }) => <em className="italic" {...props} />,
                            // Style blockquotes
                            blockquote: ({ node, ...props }) => (
                              <blockquote className="border-l-4 border-slate-300 pl-3 italic my-2" {...props} />
                            ),
                          }}
                        >
                          {message.assistantText}
                        </ReactMarkdown>
                      </div>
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
