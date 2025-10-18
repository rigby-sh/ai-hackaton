import { getClientCookie } from './client-cookies'

/**
 * Get the current cart ID from cookie
 * Returns null if no cart exists
 */
export function getCartId(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  
  return getClientCookie('_medusa_cart_id')
}

