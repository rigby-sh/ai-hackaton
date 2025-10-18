"use client"

import { Cart, CartItem, Customization } from "types/cart"
import { getCartId } from "@lib/util/get-cart-id"

const MEDUSA_BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

/**
 * Transform Medusa cart response to our Cart type
 */
function transformMedusaCart(medusaCart: any): Cart {
  return {
    id: medusaCart.id,
    items: medusaCart.items?.map((item: any) => ({
      id: item.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      title: item.product?.title || item.title || 'Unknown Product',
      variant_title: item.variant?.title || item.variant_title || 'Default',
      quantity: item.quantity,
      unit_price: item.unit_price || 0,
      total: item.total || (item.unit_price * item.quantity),
      thumbnail: item.product?.thumbnail || item.thumbnail,
      customizations: parseCustomizations(item.metadata),
    })) || [],
    subtotal: medusaCart.subtotal || 0,
    total: medusaCart.total || 0,
    tax_total: medusaCart.tax_total,
    discount_total: medusaCart.discount_total,
    currency_code: medusaCart.currency_code || 'usd',
    completed_at: medusaCart.completed_at,
  }
}

/**
 * Parse customizations from item metadata
 */
function parseCustomizations(metadata: any): Customization[] | undefined {
  if (!metadata?.customizations) return undefined
  
  try {
    const customizations = typeof metadata.customizations === 'string' 
      ? JSON.parse(metadata.customizations)
      : metadata.customizations
    
    return Array.isArray(customizations) ? customizations : undefined
  } catch (error) {
    console.error('[Voice Cart] Failed to parse customizations:', error)
    return undefined
  }
}

/**
 * Fetch cart from Medusa backend
 */
export async function fetchCart(cartId?: string): Promise<Cart | null> {
  const id = cartId || getCartId()
  
  if (!id) {
    console.log('[Voice Cart] No cart ID available')
    return null
  }

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    
    if (PUBLISHABLE_KEY) {
      headers['x-publishable-api-key'] = PUBLISHABLE_KEY
    }

    const url = `${MEDUSA_BACKEND_URL}/store/carts/${id}`
    console.log('[Voice Cart] Fetching cart from URL:', url)
    console.log('[Voice Cart] Request headers:', headers)
    
    const response = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store', // Always get fresh cart data
    })

    console.log('[Voice Cart] Response status:', response.status, response.statusText)

    if (!response.ok) {
      if (response.status === 404) {
        console.log('[Voice Cart] Cart not found:', id)
        return null
      }
      const errorText = await response.text()
      console.error('[Voice Cart] Error response:', errorText)
      throw new Error(`Failed to fetch cart: ${response.status}`)
    }

    const data = await response.json()
    console.log('[Voice Cart] Fetched cart data:', JSON.stringify(data.cart, null, 2))
    
    const transformedCart = transformMedusaCart(data.cart)
    console.log('[Voice Cart] Transformed cart:', transformedCart)
    
    return transformedCart
  } catch (error) {
    console.error('[Voice Cart] Error fetching cart:', error)
    return null
  }
}

/**
 * Refresh cart data from backend
 * Only fetches if cart_id cookie exists (set by backend via WebSocket)
 * @param providedCartId - Optional cart ID to use instead of reading from cookie
 * @returns The fetched cart (caller should update store if needed)
 */
export async function refreshCart(providedCartId?: string): Promise<Cart | null> {
  const cartId = providedCartId || getCartId()
  
  console.log('[Voice Cart] refreshCart called with:', { providedCartId, cookieCartId: getCartId(), finalCartId: cartId })
  
  if (!cartId) {
    console.log('[Voice Cart] No cart_id - waiting for backend to set it via WebSocket')
    return null
  }
  
  console.log('[Voice Cart] Starting fetch for cart ID:', cartId)
  const cart = await fetchCart(cartId)
  
  console.log('[Voice Cart] Fetch completed. Result:', cart ? 'Cart found' : 'Cart not found')
  
  if (!cart) {
    console.log('[Voice Cart] Cart not found - backend will create new one')
    return null
  }
  
  console.log('[Voice Cart] Returning cart to caller:', cart)
  return cart
}

/**
 * Reinitialize cart for WebSocket connection
 * Calls backend endpoint to create a new cart for the websocket session
 * @returns The new cart ID
 */
export async function reinitializeCartForWebsocket(): Promise<string | null> {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    
    if (PUBLISHABLE_KEY) {
      headers['x-publishable-api-key'] = PUBLISHABLE_KEY
    }

    const response = await fetch(`${MEDUSA_BACKEND_URL}/store/reinitialize-cart-websocket`, {
      method: 'POST',
      headers,
      credentials: 'include',
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Cart API] Reinitialize error response:', errorText)
      throw new Error(`Failed to reinitialize cart: ${response.status}`)
    }
    
    const data = await response.json()
    const newCartId = data.cart_id || data.id
    
    console.log('[Cart API] New cart ID received:', newCartId)
    return newCartId
  } catch (error) {
    console.error('[Cart API] Failed to reinitialize cart:', error)
    return null
  }
}

