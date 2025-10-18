"use client"

interface ModifierBreadcrumbProps {
  path: string[]
  onNavigate: (index: number) => void
}

export function ModifierBreadcrumb({ path, onNavigate }: ModifierBreadcrumbProps) {
  if (path.length === 0) return null

  return (
    <div className="flex items-center gap-2 text-sm mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
      <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="text-blue-900 font-medium">Navigation:</span>
      {path.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index > 0 && (
            <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          )}
          <button
            onClick={() => onNavigate(index)}
            className={`
              px-2 py-1 rounded transition-colors
              ${index === path.length - 1
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-blue-700 hover:bg-blue-100'
              }
            `}
          >
            {item}
          </button>
        </div>
      ))}
    </div>
  )
}
