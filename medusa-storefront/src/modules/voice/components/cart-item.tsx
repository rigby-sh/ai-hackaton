"use client"

import { CartItem as CartItemType, Customization } from "types/cart"
import Image from "next/image"

interface CartItemProps {
  item: CartItemType
  currencyCode: string
}

export function CartItem({ item, currencyCode }: CartItemProps) {
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode.toUpperCase(),
    }).format(amount / 100)
  }

  const renderCustomizations = (customizations: Customization[], level = 0) => {
    if (!customizations || customizations.length === 0) return null

    return (
      <div className={`space-y-1 ${level > 0 ? 'ml-4' : ''}`}>
        {customizations.map((customization, index) => (
          <div key={`${customization.modifier_variant_id}-${index}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">
                {level > 0 && '└ '}
                {customization.modifier_variant_title}
              </span>
              {customization.price > 0 && (
                <span className="text-gray-500">
                  +{formatPrice(customization.price)}
                </span>
              )}
            </div>
            {customization.nested_customizations &&
              renderCustomizations(customization.nested_customizations, level + 1)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex gap-3 p-3 bg-white rounded-lg border border-gray-200">
      {/* Thumbnail */}
      {item.thumbnail && (
        <div className="relative w-16 h-16 flex-shrink-0 rounded overflow-hidden">
          <Image
            src={item.thumbnail}
            alt={item.title}
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Item Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-gray-900 text-sm truncate">
              {item.title}
            </h4>
            <p className="text-xs text-gray-500">
              {item.variant_title} × {item.quantity}
            </p>
          </div>
          <span className="font-semibold text-gray-900 text-sm whitespace-nowrap">
            {formatPrice(item.total)}
          </span>
        </div>

        {/* Customizations */}
        {item.customizations && item.customizations.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            {renderCustomizations(item.customizations)}
          </div>
        )}
      </div>
    </div>
  )
}
