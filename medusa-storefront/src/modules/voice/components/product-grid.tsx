"use client"

import { HttpTypes } from "@medusajs/types"
import { ProductTile } from "./product-tile"
import { motion } from "framer-motion"

interface ProductGridProps {
  products: HttpTypes.StoreProduct[]
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 flex-col gap-4">
        <p className="text-slate-400 text-lg">No products available</p>
      </div>
    )
  }

  return (
    <div>
      {/* Product Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mr-8"
      >
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <ProductTile product={product} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
