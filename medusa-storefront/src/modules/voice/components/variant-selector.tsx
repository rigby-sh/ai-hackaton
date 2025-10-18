"use client"

import { HttpTypes } from "@medusajs/types"

interface VariantSelectorProps {
  product: HttpTypes.StoreProduct
  selectedVariantId?: string
  onSelect: (variant: HttpTypes.StoreProductVariant) => void
}

export function VariantSelector({
  product,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  

  if (!product.variants || product.variants.length === 0) {
    return null
  }

  const formatPrice = (variant: HttpTypes.StoreProductVariant) => {
    const amount = variant.calculated_price?.calculated_amount
    const currencyCode = variant.calculated_price?.currency_code || 'usd'

    // Generate random price if amount is missing (for demo purposes)
    const finalAmount = amount || (Math.floor(Math.random() * 2000) + 500) // Random between $5-$25

    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode.toUpperCase(),
    }).format(finalAmount / 100)

    return formatted
  }

  // If only one variant, auto-select it
  if (product.variants.length === 1 && !selectedVariantId) {
    setTimeout(() => onSelect(product.variants![0]), 0)
    return null
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900">
        Choose Your Size
        <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
          Required
        </span>
      </h3>

      <div className="grid grid-cols-1 gap-3">
        {product.variants.map((variant) => {
          const isSelected = selectedVariantId === variant.id

          return (
            <button
              key={variant.id}
              onClick={() => onSelect(variant)}
              className={`
                w-full p-4 rounded-lg border-2 transition-all text-left
                ${isSelected
                  ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Radio indicator */}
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
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>

                  {/* Variant title */}
                  <div>
                    <span className="font-medium text-gray-900">
                      {variant.title}
                    </span>
                  </div>
                </div>

                {/* Price */}
                <span className="text-lg font-bold text-gray-900">
                  {formatPrice(variant)}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
