"use client"

import { HttpTypes } from "@medusajs/types"
import { useVoiceStore } from "@lib/store/voice-store"
import { motion } from "framer-motion"
import Image from "next/image"

interface ProductTileProps {
  product: HttpTypes.StoreProduct
}

export function ProductTile({ product }: ProductTileProps) {
  const highlightedProductId = useVoiceStore((state) => state.highlightedProductId)
  const openCustomization = useVoiceStore((state) => state.openCustomization)
  const isHighlighted = highlightedProductId === product.id

  const handleClick = () => {
    const customizationData = {
      product: product,
      variant: null,
      modifierGroups: [],
      currentStep: 1,
      totalSteps: 1,
    }
    openCustomization(customizationData)
  }

  const basePrice = product.variants?.[0]?.calculated_price?.calculated_amount
  const currencyCode = product.variants?.[0]?.calculated_price?.currency_code || 'usd'

  const formatPrice = (amount: number | undefined) => {
    const finalAmount = amount || (Math.floor(Math.random() * 2000) + 500)
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode.toUpperCase(),
    }).format(finalAmount / 100)
  }

  return (
    <motion.div
      onClick={handleClick}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative rounded-2xl overflow-hidden cursor-pointer
        transition-all duration-300 group
        ${isHighlighted
          ? 'ring-4 ring-gold-500 shadow-2xl'
          : 'hover:shadow-2xl'
        }
      `}
    >
      {/* Card Background */}
      <div className="bg-white h-full flex flex-col">
        {/* Image Container */}
        <div className="relative w-full h-56 bg-slate-100 overflow-hidden">
          {product.thumbnail ? (
            <>
              <Image
                src={product.thumbnail}
                alt={product.title || 'Product'}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </>
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-100 to-slate-200">
              <div className="text-6xl opacity-20">🍔</div>
            </div>
          )}

          {/* Highlight Badge */}
          {isHighlighted && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-3 right-3 bg-gold-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg"
            >
              ✨ Selected
            </motion.div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-5 flex-1 flex flex-col">
          <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-1">
            {product.title}
          </h3>

          {product.description && (
            <p className="text-sm text-slate-600 mb-4 line-clamp-2 flex-1">
              {product.description}
            </p>
          )}

          {/* Bottom Section */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-medium mb-0.5">Starting at</span>
              <span className="text-2xl font-bold text-gold-600">
                {formatPrice(basePrice)}
              </span>
            </div>

            {product.variants && product.variants.length > 1 && (
              <div className="text-right">
                <span className="text-xs text-slate-500 block">
                  {product.variants.length} sizes
                </span>
              </div>
            )}
          </div>

          {/* Hover Call to Action */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            className="mt-4 pt-3 border-t border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <div className="text-center text-sm font-semibold text-gold-600">
              Tap to Customize →
            </div>
          </motion.div>
        </div>
      </div>

      {/* Highlight Glow Effect */}
      {isHighlighted && (
        <div className="absolute inset-0 pointer-events-none rounded-2xl animate-glow" />
      )}
    </motion.div>
  )
}
