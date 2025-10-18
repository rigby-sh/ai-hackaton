/**
 * Client-side cookie utilities
 * For use in browser/client components
 */

export function setClientCookie(name: string, value: string, days: number = 7) {
  const date = new Date()
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
  const expires = `expires=${date.toUTCString()}`
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : ""
  const cookieString = `${name}=${value}; ${expires}; path=/; SameSite=Strict${secure}`
  console.log('[Client Cookies] Setting cookie:', { name, value, cookieString })
  document.cookie = cookieString
  console.log('[Client Cookies] All cookies after set:', document.cookie)
}

export function getClientCookie(name: string): string | null {
  console.log('[Client Cookies] Getting cookie:', name)
  console.log('[Client Cookies] All cookies:', document.cookie)
  const nameEQ = `${name}=`
  const ca = document.cookie.split(';')
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) === ' ') c = c.substring(1, c.length)
    if (c.indexOf(nameEQ) === 0) {
      const value = c.substring(nameEQ.length, c.length)
      console.log('[Client Cookies] Found cookie value:', value)
      return value
    }
  }
  console.log('[Client Cookies] Cookie not found')
  return null
}

export function removeClientCookie(name: string) {
  console.log('[Client Cookies] Removing cookie:', name)
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`
  console.log('[Client Cookies] All cookies after remove:', document.cookie)
}

