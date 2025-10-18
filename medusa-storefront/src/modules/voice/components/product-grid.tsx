"use client"

import { HttpTypes } from "@medusajs/types"
import { ProductTile } from "./product-tile"

interface ProductGridProps {
  categories: (HttpTypes.StoreProductCategory & {
    products: HttpTypes.StoreProduct[]
  })[]
}

export function ProductGrid({ categories }: ProductGridProps) {
  if (categories.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No products available</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-96">
      {categories.map((category) => (
        <div key={category.id}>
          {/* Category Header */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {category.name}
            </h2>
            {category.description && (
              <p className="text-gray-600">{category.description}</p>
            )}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {category.products.map((product) => (
              <ProductTile key={product.id} product={product} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
