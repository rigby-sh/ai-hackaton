"use client"

import { ModifierVariant } from "types/voice"

interface ModifierOptionProps {
  variant: ModifierVariant
  isSelected: boolean
  onSelect: () => void
  isVoiceActive?: boolean
}

export function ModifierOption({
  variant,
  isSelected,
  onSelect,
  isVoiceActive = false,
}: ModifierOptionProps) {

  const formatPrice = (amount: number, currencyCode: string) => {

    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode.toUpperCase(),
    }).format(amount / 100)

    return formatted
  }

  return (
    <button
      onClick={onSelect}
      className={`
        w-full p-4 rounded-lg border-2 transition-all text-left
        ${isSelected
          ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }
        ${isVoiceActive ? 'animate-pulse ring-2 ring-blue-300' : ''}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Checkbox/Radio indicator */}
          <div
            className={`
              w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
              ${isSelected
                ? 'border-green-500 bg-green-500'
                : 'border-gray-300'
              }
            `}
          >
            {isSelected && (
              <svg
                className="w-3 h-3 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>

          {/* Option title */}
          <span className="font-medium text-gray-900">{variant.title}</span>
        </div>

        {/* Price */}
        {variant.price > 0 && (
          <span className="text-sm font-semibold text-green-600">
            +{formatPrice(variant.price, variant.currency_code)}
          </span>
        )}

        {variant.price === 0 && (
          <span className="text-sm text-gray-500">Free</span>
        )}
      </div>
    </button>
  )
}
