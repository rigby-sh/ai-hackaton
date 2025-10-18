import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import {
  queryProducts,
  findUpsellOpportunities,
  findSimilarProducts,
} from "../rag/query-products";

export const searchProductsTool = createTool({
  id: "search-products",
  description:
    "Search for products using semantic search. Returns products with their variants. IMPORTANT: Each product has multiple variants (sizes/options). To add to cart, you must use the variant.id from the variants array, not the productId.",
  inputSchema: z.object({
    query: z
      .string()
      .describe(
        'Search query for products (e.g., "burger", "large drink", "meal with fries")'
      ),
    limit: z.number().default(5).describe("Number of results to return"),
  }),
  outputSchema: z.object({
    products: z.array(
      z.object({
        productId: z.string().describe("The product ID (NOT used for cart)"),
        productTitle: z.string(),
        category: z.string(),
        similarity: z.number(),
        variants: z
          .array(z.any())
          .describe(
            "Array of variants with id, title, and price. Use variant.id when adding to cart."
          ),
      })
    ),
  }),
  execute: async ({ context }) => {
    const results = await queryProducts(context.query, context.limit);

    return {
      products: results.map((r) => ({
        productId: r.productId,
        productTitle: r.productTitle,
        category: r.category,
        similarity: r.similarity,
        variants: r.metadata.variants || [],
      })),
    };
  },
});

export const findUpsellsTool = createTool({
  id: "find-upsells",
  description:
    "Find upsell and cross-sell opportunities based on current cart items. Returns products with variants. Remember: use variant.id from the variants array when adding to cart.",
  inputSchema: z.object({
    currentProducts: z
      .array(z.string())
      .describe("Array of current product titles in the cart"),
    limit: z
      .number()
      .default(3)
      .describe("Number of recommendations to return"),
  }),
  outputSchema: z.object({
    recommendations: z.array(
      z.object({
        productId: z.string().describe("Product ID (NOT for cart)"),
        productTitle: z.string(),
        category: z.string(),
        similarity: z.number(),
        variants: z
          .array(z.any())
          .describe("Use variant.id when adding to cart"),
        reason: z.string(),
      })
    ),
  }),
  execute: async ({ context }) => {
    const results = await findUpsellOpportunities(
      context.currentProducts,
      context.limit
    );
    return {
      recommendations: results.map((r) => ({
        productId: r.productId,
        productTitle: r.productTitle,
        category: r.category,
        similarity: r.similarity,
        variants: r.metadata.variants || [],
        reason: `Complements your ${context.currentProducts.join(", ")}`,
      })),
    };
  },
});

export const getSimilarProductsTool = createTool({
  id: "get-similar-products",
  description:
    "Find products similar to a given product. Returns products with variants. Remember: use variant.id from the variants array when adding to cart.",
  inputSchema: z.object({
    productName: z
      .string()
      .describe("Name of the product to find similar items for"),
    limit: z
      .number()
      .default(3)
      .describe("Number of similar products to return"),
  }),
  outputSchema: z.object({
    similarProducts: z.array(
      z.object({
        productId: z.string().describe("Product ID (NOT for cart)"),
        productTitle: z.string(),
        category: z.string(),
        similarity: z.number(),
        variants: z
          .array(z.any())
          .describe("Use variant.id when adding to cart"),
      })
    ),
  }),
  execute: async ({ context }) => {
    const results = await findSimilarProducts(
      context.productName,
      context.limit
    );
    return {
      similarProducts: results.map((r) => ({
        productId: r.productId,
        productTitle: r.productTitle,
        category: r.category,
        similarity: r.similarity,
        variants: r.metadata.variants || [],
      })),
    };
  },
});
