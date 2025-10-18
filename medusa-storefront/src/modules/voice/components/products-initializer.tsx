"use client"

import { useEffect } from "react"
import { HttpTypes } from "@medusajs/types"
import { useVoiceStore } from "@lib/store/voice-store"

interface ProductsInitializerProps {
  allProducts: HttpTypes.StoreProduct[]
}

export function ProductsInitializer({ allProducts }: ProductsInitializerProps) {
  const setAllProducts = useVoiceStore((state) => state.setAllProducts)

  useEffect(() => {
    setAllProducts(allProducts)
  }, [allProducts, setAllProducts])

  return null
}
