"use client"

import { HttpTypes } from "@medusajs/types"
import { ProductTile } from "./product-tile"

interface ProductGridProps {
  products: HttpTypes.StoreProduct[]
}

export function ProductGrid({ products }: ProductGridProps) {

  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 flex-col gap-4">
        <p className="text-gray-500">No products available</p>
      </div>
    )
  }

  return (
    <div className="pb-96">
      {/* Flat Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductTile key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
