"use client"

interface ModifierProgressProps {
  current: number
  total: number
}

export function ModifierProgress({ current, total }: ModifierProgressProps) {
  const percentage = (current / total) * 100

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Customization Progress</span>
        <span className="font-medium text-gray-900">
          Step {current} of {total}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="bg-green-500 h-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
