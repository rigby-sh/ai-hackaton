"use client"

import { HttpTypes } from "@medusajs/types"
import { useVoiceStore } from "@lib/store/voice-store"
import Image from "next/image"

interface ProductTileProps {
  product: HttpTypes.StoreProduct
}

export function ProductTile({ product }: ProductTileProps) {
  const highlightedProductId = useVoiceStore((state) => state.highlightedProductId)
  const openCustomization = useVoiceStore((state) => state.openCustomization)
  const isHighlighted = highlightedProductId === product.id

  const handleClick = () => {
    // Open customization with real product data
    // The modal will handle variant selection and fetching modifiers
    const customizationData = {
      product: product,
      variant: null, // Will be selected in modal
      modifierGroups: [], // Will be fetched based on variant
      currentStep: 1,
      totalSteps: 1,
    }

    openCustomization(customizationData)
  }

  // Get the base price from the first variant
  const basePrice = product.variants?.[0]?.calculated_price?.calculated_amount
  const currencyCode = product.variants?.[0]?.calculated_price?.currency_code || 'usd'


  const formatPrice = (amount: number | undefined) => {
    // Generate random price if amount is missing (for demo purposes)
    const finalAmount = amount || (Math.floor(Math.random() * 2000) + 500) // Random between $5-$25

    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode.toUpperCase(),
    }).format(finalAmount / 100)
    return formatted
  }

  return (
    <div
      onClick={handleClick}
      className={`
        relative rounded-lg border-2 transition-all duration-300 overflow-hidden cursor-pointer
        ${isHighlighted
          ? 'border-green-500 shadow-lg ring-4 ring-green-200 scale-105'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
        }
      `}
    >
      {/* Thumbnail */}
      <div className="relative w-full h-48 bg-gray-100">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.title || 'Product'}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <span className="text-4xl">🍔</span>
          </div>
        )}

        {/* Highlight Badge */}
        {isHighlighted && (
          <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
            Selected
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
          {product.title}
        </h3>

        {product.description && (
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-2">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(basePrice)}
          </span>

          {product.variants && product.variants.length > 1 && (
            <span className="text-xs text-gray-500">
              {product.variants.length} options
            </span>
          )}
        </div>

        {/* Click hint */}
        {/* <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            👆 Click to customize
          </p>
        </div> */}
      </div>
    </div>
  )
}
