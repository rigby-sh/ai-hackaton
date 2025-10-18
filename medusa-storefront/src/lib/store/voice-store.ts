import { create } from "zustand"
import { VoiceStatus, Message, CustomizationRequest } from "types/voice"
import { Cart } from "types/cart"
import { HttpTypes } from "@medusajs/types"
import { setClientCookie } from '../util/client-cookies'

interface VoiceState {
  // Session
  sessionId: string | null
  isConnected: boolean
  status: VoiceStatus
  error: string | null

  // Conversation
  transcript: Message[]

  // Products (all products including modifier groups)
  allProducts: HttpTypes.StoreProduct[]

  // Cart
  cart: Cart | null

  // Customization
  isCustomizing: boolean
  customizationData: CustomizationRequest | null
  selectedModifiers: Map<string, string[]>

  // Product highlight
  highlightedProductId: string | null

  // Actions
  setSessionId: (sessionId: string) => void
  setConnected: (isConnected: boolean) => void
  setStatus: (status: VoiceStatus) => void
  setError: (error: string | null) => void
  addMessage: (message: Omit<Message, "id">) => void
  appendToLastMessage: (text: string) => void
  clearTranscript: () => void
  setAllProducts: (products: HttpTypes.StoreProduct[]) => void
  updateCart: (cart: Cart | null) => void
  openCustomization: (data: CustomizationRequest) => void
  closeCustomization: () => void
  selectModifier: (
    groupId: string,
    variantId: string,
    multiSelect?: boolean
  ) => void
  clearModifierSelection: (groupId: string) => void
  highlightProduct: (productId: string | null) => void
  reset: () => void
}

const initialState = {
  sessionId: null,
  isConnected: false,
  status: "idle" as VoiceStatus,
  error: null,
  transcript: [],
  allProducts: [],
  cart: null,
  isCustomizing: false,
  customizationData: null,
  selectedModifiers: new Map<string, string[]>(),
  highlightedProductId: null,
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  ...initialState,

  setSessionId: (sessionId) => set({ sessionId }),

  setConnected: (isConnected) => set({ isConnected }),

  setStatus: (status) => set({ status }),

  setError: (error) => set({ error }),

  addMessage: (message) =>
    set((state) => ({
      transcript: [
        ...state.transcript,
        {
          ...message,
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        },
      ],
    })),

  appendToLastMessage: (text) =>
    set((state) => {
      if (state.transcript.length === 0) {
        // No messages yet, create a new one
        return {
          transcript: [
            {
              id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              userText: "",
              assistantText: text,
              timestamp: Date.now(),
            },
          ],
        }
      }

      // Append to the last message's assistantText
      const lastIndex = state.transcript.length - 1
      const updatedTranscript = [...state.transcript]
      updatedTranscript[lastIndex] = {
        ...updatedTranscript[lastIndex],
        assistantText: updatedTranscript[lastIndex].assistantText + text,
      }

      return { transcript: updatedTranscript }
    }),

  clearTranscript: () => set({ transcript: [] }),

  setAllProducts: (products) => set({ allProducts: products }),

  updateCart: (cart) => {
    // Check if cart is completed
    if (cart?.completed_at) {
      console.log('[Voice Store] Cart is completed, triggering reinitialize')
      // Trigger cart reinitialization
      // We'll use a custom event to notify components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-completed'))
      }
      // Don't save this cart - it's already completed
      return
    }
    
    // Save cart_id to cookie for future requests
    if (cart?.id) {
      try {
        setClientCookie('_medusa_cart_id', cart.id, 7)
        console.log('[Voice Store] Cart ID saved to cookie:', cart.id)
      } catch (error) {
        console.error('[Voice Store] Failed to save cart_id cookie:', error)
      }
    }
    set({ cart })
  },

  openCustomization: (data) =>
    set({
      isCustomizing: true,
      customizationData: data,
      selectedModifiers: new Map(),
    }),

  closeCustomization: () =>
    set({
      isCustomizing: false,
      customizationData: null,
      selectedModifiers: new Map(),
    }),

  selectModifier: (groupId, variantId, multiSelect = false) =>
    set((state) => {
      const newMap = new Map(state.selectedModifiers)
      const current = newMap.get(groupId) || []

      if (multiSelect) {
        // Toggle selection for multi-select
        if (current.includes(variantId)) {
          const filtered = current.filter((id) => id !== variantId)
          if (filtered.length === 0) {
            newMap.delete(groupId)
          } else {
            newMap.set(groupId, filtered)
          }
        } else {
          newMap.set(groupId, [...current, variantId])
        }
      } else {
        // Single select - replace
        newMap.set(groupId, [variantId])
      }

      return { selectedModifiers: newMap }
    }),

  clearModifierSelection: (groupId) =>
    set((state) => {
      const newMap = new Map(state.selectedModifiers)
      newMap.delete(groupId)
      return { selectedModifiers: newMap }
    }),

  highlightProduct: (productId) => set({ highlightedProductId: productId }),

  reset: () => set(initialState),
}))

// Selectors
export const selectIsListening = (state: VoiceState) =>
  state.status === "listening"
export const selectIsSpeaking = (state: VoiceState) =>
  state.status === "speaking"
export const selectIsProcessing = (state: VoiceState) =>
  state.status === "processing"
export const selectCanInteract = (state: VoiceState) =>
  state.isConnected && !["processing", "speaking"].includes(state.status)
export const selectCartTotal = (state: VoiceState) => state.cart?.total || 0
export const selectCartItemCount = (state: VoiceState) =>
  state.cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0
