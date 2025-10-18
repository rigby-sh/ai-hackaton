"use client"

import { useVoiceStore, selectCartItemCount, selectCartTotal } from "@lib/store/voice-store"
import { CartItem } from "./cart-item"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useState } from "react"
import { refreshCart } from "@lib/data/voice-cart"

export function DynamicCart() {
  const cart = useVoiceStore((state) => state.cart)
  const updateCart = useVoiceStore((state) => state.updateCart)
  const itemCount = useVoiceStore(selectCartItemCount)
  const total = useVoiceStore(selectCartTotal)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Log cart content for debugging
  console.log('[Dynamic Cart] Current cart state:', {
    hasCart: !!cart,
    cartId: cart?.id,
    itemCount,
    items: cart?.items?.map(item => ({
      id: item.id,
      title: item.title,
      variant: item.variant_title,
      quantity: item.quantity,
      price: item.unit_price,
      total: item.total,
      customizations: item.customizations?.length || 0
    })),
    subtotal: cart?.subtotal,
    total: cart?.total,
    currency: cart?.currency_code
  })

  const handleRefresh = async () => {
    setIsRefreshing(true)
    console.log('[Dynamic Cart] Reinitializing cart...')
    
    try {
      // Import the reinitialize function from voice cart API
      const { reinitializeCartForWebsocket } = await import('@lib/data/voice-cart')
      const newCartId = await reinitializeCartForWebsocket()
      
      if (newCartId) {
        // Fetch the new empty cart
        const freshCart = await refreshCart(newCartId)
        if (freshCart) {
          updateCart(freshCart)
          console.log('[Dynamic Cart] Cart reinitialized successfully')
        }
      }
    } catch (error) {
      console.error('[Dynamic Cart] Failed to reinitialize cart:', error)
    } finally {
      setTimeout(() => setIsRefreshing(false), 500) // Show spinner for at least 500ms
    }
  }

  if (!cart) {
    return (
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-[400px] bg-gradient-to-r from-slate-900 to-slate-800 border-t-2 border-slate-700 shadow-2xl z-30"
      >
        <div className="max-w-7xl mx-auto p-6">
          <h3 className="text-2xl font-bold text-white mb-4">Your Order</h3>
          <div className="text-center py-8">
            <p className="text-slate-400 text-lg">Your cart is empty</p>
            <p className="text-slate-500 text-sm mt-1">Start ordering with voice!</p>
          </div>
        </div>
      </motion.div>
    )
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cart.currency_code.toUpperCase(),
    }).format(amount)
  }

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 25 }}
      className="fixed bottom-0 left-0 right-[400px] bg-gradient-to-r from-slate-900 to-slate-800 border-t-2 border-gold-500 shadow-2xl z-30"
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

          {/* Refresh Button */}
          <motion.button
            onClick={handleRefresh}
            disabled={isRefreshing}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg 
              className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
              />
            </svg>
            <span className="text-sm font-medium">
              {isRefreshing ? 'Clearing...' : 'New Order'}
            </span>
          </motion.button>
        </div>

        {/* Two Column Layout: Cart Items (2/3) | Summary (1/3) */}
        <div className="flex gap-6">
          {/* Left Side - Cart Items (2/3) */}
          <div className="flex-[2] min-w-0">
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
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
          </div>

          {/* Right Side - Summary (1/3) */}
          <div className="flex-[1] border-l-2 border-slate-700 pl-6 flex flex-col">
            <div className="space-y-2 mb-4 flex-1">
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
                {cart.items.length > 0 ? 'Checkout →' : 'Cart is Empty'}
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
