"use client"

import { useVoiceStore, selectCartItemCount, selectCartTotal } from "@lib/store/voice-store"
import { CartItem } from "./cart-item"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"

export function DynamicCart() {
  const cart = useVoiceStore((state) => state.cart)
  const itemCount = useVoiceStore(selectCartItemCount)
  const total = useVoiceStore(selectCartTotal)

  if (!cart) {
    return (
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-slate-900 to-slate-800 border-t-2 border-slate-700 shadow-2xl p-6 z-30"
      >
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-slate-400 text-lg">Your cart is empty</p>
          <p className="text-slate-500 text-sm mt-1">Start ordering with voice!</p>
        </div>
      </motion.div>
    )
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cart.currency_code.toUpperCase(),
    }).format(amount / 100)
  }

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 25 }}
      className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-slate-900 to-slate-800 border-t-2 border-gold-500 shadow-2xl z-30"
    >
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-bold text-white">
              Your Order
            </h3>
            {itemCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-gold-500 text-white text-sm font-bold px-3 py-1 rounded-full"
              >
                {itemCount}
              </motion.div>
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="space-y-3 max-h-48 overflow-y-auto mb-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
          <AnimatePresence>
            {cart.items.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center text-slate-400 py-8"
              >
                No items in cart yet
              </motion.p>
            ) : (
              cart.items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CartItem key={item.id} item={item} currencyCode={cart.currency_code} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="border-t-2 border-slate-700 pt-4">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Subtotal</span>
              <span className="text-white font-medium">{formatPrice(cart.subtotal)}</span>
            </div>

            {cart.tax_total !== undefined && cart.tax_total > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tax</span>
                <span className="text-white font-medium">{formatPrice(cart.tax_total)}</span>
              </div>
            )}

            {cart.discount_total !== undefined && cart.discount_total > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Discount</span>
                <span className="font-medium">-{formatPrice(cart.discount_total)}</span>
              </div>
            )}

            <div className="flex justify-between text-xl font-bold pt-3 border-t border-slate-700">
              <span className="text-white">Total</span>
              <span className="text-gold-400">{formatPrice(total)}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/checkout"
              className={`
                block w-full text-center py-4 px-6 rounded-xl font-bold transition-all text-lg
                ${cart.items.length > 0
                  ? 'bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-white shadow-lg shadow-gold-500/50'
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed pointer-events-none'
                }
              `}
            >
              {cart.items.length > 0 ? 'Proceed to Checkout →' : 'Cart is Empty'}
            </Link>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
