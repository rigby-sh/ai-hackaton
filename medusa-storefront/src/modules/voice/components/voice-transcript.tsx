"use client"

import { useVoiceStore } from "@lib/store/voice-store"
import { useEffect, useRef } from "react"

export function VoiceTranscript() {
  const transcript = useVoiceStore((state) => state.transcript)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [transcript])

  if (transcript.length === 0) return null

  return (
    <div className="fixed bottom-96 left-4 w-96 max-h-64 bg-white rounded-lg shadow-lg p-4 z-40">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">Conversation</h3>
        <button
          onClick={() => useVoiceStore.getState().clearTranscript()}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          Clear
        </button>
      </div>

      <div
        ref={scrollRef}
        className="space-y-3 overflow-y-auto max-h-48"
      >
        {transcript.map((message) => (
          <div key={message.id} className="space-y-1">
            {message.userText && (
              <div className="flex justify-end">
                <div className="bg-blue-100 text-blue-900 rounded-lg px-3 py-2 max-w-[80%] text-sm">
                  {message.userText}
                </div>
              </div>
            )}
            {message.assistantText && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 rounded-lg px-3 py-2 max-w-[80%] text-sm">
                  {message.assistantText}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
