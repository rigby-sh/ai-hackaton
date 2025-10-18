"use client"

import { useVoiceStore, selectCartItemCount, selectCartTotal } from "@lib/store/voice-store"
import { CartItem } from "./cart-item"
import Link from "next/link"

export function DynamicCart() {
  const cart = useVoiceStore((state) => state.cart)
  const itemCount = useVoiceStore(selectCartItemCount)
  const total = useVoiceStore(selectCartTotal)

  if (!cart) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-6 z-30">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          Your cart is empty. Start ordering with voice!
        </div>
      </div>
    )
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cart.currency_code.toUpperCase(),
    }).format(amount / 100)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-2xl z-30">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            Your Order
            {itemCount > 0 && (
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
            )}
          </h3>
        </div>

        {/* Cart Items */}
        <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
          {cart.items.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              No items in cart yet
            </p>
          ) : (
            cart.items.map((item) => (
              <CartItem key={item.id} item={item} currencyCode={cart.currency_code} />
            ))
          )}
        </div>

        {/* Summary */}
        <div className="border-t-2 border-gray-200 pt-4">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">{formatPrice(cart.subtotal)}</span>
            </div>

            {cart.tax_total !== undefined && cart.tax_total > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax</span>
                <span className="text-gray-900">{formatPrice(cart.tax_total)}</span>
              </div>
            )}

            {cart.discount_total !== undefined && cart.discount_total > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(cart.discount_total)}</span>
              </div>
            )}

            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span className="text-gray-900">Total</span>
              <span className="text-gray-900">{formatPrice(total)}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <Link
            href="/checkout"
            className={`
              block w-full text-center py-3 px-6 rounded-lg font-semibold transition-colors
              ${cart.items.length > 0
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed pointer-events-none'
              }
            `}
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  )
}
