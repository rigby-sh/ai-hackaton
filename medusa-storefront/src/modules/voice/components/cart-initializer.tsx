"use client"

import { useEffect } from "react"
import { useVoiceStore } from "@lib/store/voice-store"
import { refreshCart } from "@lib/data/voice-cart"

/**
 * Component to fetch and initialize cart data from Medusa backend
 * Should be mounted once at the app root level
 */
export function CartInitializer() {
  const updateCart = useVoiceStore((state) => state.updateCart)

  useEffect(() => {
    // Note: We don't load cart on initial mount because:
    // 1. WebSocket will reconnect with existing cart_id (cart persists)
    // 2. If cart is completed (completed_at set), it will auto-reinitialize
    // 3. Backend will send cart_update with the cart data
    console.log('[Cart Initializer] Waiting for WebSocket to sync cart...')
    
    // Cart will be populated when backend sends cart_update message
  }, [])

  // This component doesn't render anything
  return null
}

