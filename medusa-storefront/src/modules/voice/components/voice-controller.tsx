"use client"

import { useVoiceSession } from "@lib/hooks/useVoiceSession"
import { useVoiceStore } from "@lib/store/voice-store"
import { useEffect } from "react"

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

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-4 min-w-[300px]">
        {/* Status Display */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Voice Assistant
            </span>
            <StatusIndicator status={status} />
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          {!isRecording ? (
            <button
              onClick={handleStart}
              disabled={status === "processing" || status === "speaking"}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {status === "connecting" ? "Connecting..." : "Start Voice Order"}
            </button>
          ) : (
            <button
              onClick={handleStop}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Stop Listening
            </button>
          )}
        </div>

        {/* Connection Status */}
        <div className="mt-2 text-xs text-gray-500 text-center">
          {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
        </div>
      </div>
    </div>
  )
}

function StatusIndicator({ status }: { status: string }) {
  const statusColors = {
    idle: "bg-gray-400",
    connecting: "bg-yellow-400",
    listening: "bg-green-500 animate-pulse",
    processing: "bg-blue-500 animate-pulse",
    speaking: "bg-purple-500 animate-pulse",
    error: "bg-red-500",
  }

  const statusLabels = {
    idle: "Idle",
    connecting: "Connecting",
    listening: "Listening",
    processing: "Processing",
    speaking: "Speaking",
    error: "Error",
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${
          statusColors[status as keyof typeof statusColors] || "bg-gray-400"
        }`}
      />
      <span className="text-xs font-medium text-gray-600">
        {statusLabels[status as keyof typeof statusLabels] || status}
      </span>
    </div>
  )
}
