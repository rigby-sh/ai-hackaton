"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions, getAuthHeaders } from "./cookies"
import { getRegion } from "./regions"

/**
 * Fetch ALL products including modifier groups
 */
export const getAllProductsIncludingModifiers = async (countryCode: string) => {
  const region = await getRegion(countryCode)

  if (!region) {
    return []
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  // Fetch ALL products including modifier groups
  const productsResponse = await sdk.client.fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
    "/store/products",
    {
      query: {
        fields: "*variants.calculated_price,*variants.metadata,*thumbnail,*metadata",
        limit: 100,
        region_id: region.id,
      },
      headers,
      next,
      cache: "force-cache",
    }
  )

  return productsResponse.products
}

/**
 * Fetch all products as a flat list for voice ordering (excludes modifier groups)
 */
export const getAllProducts = async (countryCode: string) => {
  const allProducts = await getAllProductsIncludingModifiers(countryCode)

  // Filter out modifier groups and return flat list
  return allProducts.filter(
    (product) => !product.metadata?.is_modifier_group
  )
}

/**
 * Fetch products grouped by category for voice ordering
 */
export const getProductsByCategory = async (countryCode: string) => {
  const region = await getRegion(countryCode)

  if (!region) {
    return []
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  // Fetch categories and products in parallel
  const [categoriesResponse, productsResponse] = await Promise.all([
    // Fetch categories
    sdk.client.fetch<{ product_categories: HttpTypes.StoreProductCategory[] }>(
      "/store/product-categories",
      {
        query: {
          fields: "id,name,description,handle",
          limit: 100,
        },
        headers,
        next,
        cache: "force-cache",
      }
    ),
    // Fetch products with pricing
    sdk.client.fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      "/store/products",
      {
        query: {
          fields: "*variants.calculated_price,*thumbnail,*metadata",
          limit: 100,
          region_id: region.id,
        },
        headers,
        next,
        cache: "force-cache",
      }
    ),
  ])

  const categories = categoriesResponse.product_categories
  const allProducts = productsResponse.products

  // Filter out modifier groups
  const regularProducts = allProducts.filter(
    (product) => !product.metadata?.is_modifier_group
  )

  // Map products to categories using category_ids
  const categoryMap = new Map<string, HttpTypes.StoreProduct[]>()

  for (const product of regularProducts) {
    const categoryIds = (product as any).category_id
      ? [(product as any).category_id]
      : ((product as any).categories || []).map((c: any) => c.id)

    for (const categoryId of categoryIds) {
      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, [])
      }
      categoryMap.get(categoryId)!.push(product)
    }
  }

  // Combine categories with their products
  const categoriesWithProducts = categories
    .map((category) => ({
      ...category,
      products: categoryMap.get(category.id) || [],
    }))
    .filter((category) => category.products.length > 0)

  return categoriesWithProducts
}

/**
 * Fetch modifier group products by their IDs
 */
export const getModifierGroups = async (modifierGroupIds: string[], countryCode: string) => {
  const region = await getRegion(countryCode)

  if (!region) {
    return []
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  // Fetch products by IDs
  const productsResponse = await sdk.client.fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
    "/store/products",
    {
      query: {
        id: modifierGroupIds,
        fields: "*variants.calculated_price,*variants.prices,*variants.metadata,*metadata",
        limit: 100,
        region_id: region.id,
      },
      headers,
      next,
      cache: "force-cache",
    }
  )

  // Filter and return only modifier groups
  return productsResponse.products.filter(
    (product) => product.metadata?.is_modifier_group === true
  )
}

/**
 * Fetch a single product with all its variants and modifier information
 */
export const getProductWithModifiers = async (productId: string, countryCode: string) => {
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  return sdk.client
    .fetch<{ product: HttpTypes.StoreProduct }>(`/store/products/${productId}`, {
      query: {
        fields: "*variants.calculated_price,*variants.prices,*variants.options,*variants.metadata,*options,*metadata",
        region_id: region.id,
      },
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ product }) => product)
}
