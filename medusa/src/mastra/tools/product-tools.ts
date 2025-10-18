import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import {
  queryProducts,
  findUpsellOpportunities,
  findSimilarProducts,
} from "../rag/query-products";
import { medusaHeaders } from "../utils/medusa-client";

const MEDUSA_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";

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
          .array(
            z.object({
              id: z.string(),
              title: z.string(),
              price: z.number(),
              hasModifiers: z
                .boolean()
                .describe(
                  "If true, use getModifierGroupsTool before adding to cart"
                ),
            })
          )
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
        variants: (r.metadata.variants || []).map((v: any) => ({
          id: v.id,
          title: v.title,
          price: v.price,
          hasModifiers:
            Array.isArray(v.metadata?.modifier_groups) &&
            v.metadata.modifier_groups.length > 0,
        })),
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

export const getModifierGroupsTool = createTool({
  id: "get-modifier-groups",
  description:
    "Get all modifier groups for a specific product variant. This shows customization options like sauces, add-ons, meal upgrades, etc. CRITICAL: Check this BEFORE adding to cart to see if there are required modifier groups that need customer choices.",
  inputSchema: z.object({
    variantId: z.string().describe("The variant ID to get modifier groups for"),
  }),
  outputSchema: z.object({
    variantId: z.string(),
    variantTitle: z.string(),
    modifierGroups: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        isRequired: z
          .boolean()
          .describe("If true, customer MUST make a selection"),
        isMultiple: z
          .boolean()
          .describe(
            "If true, multiple selections allowed (checkboxes). If false, single selection (radio)"
          ),
        options: z.array(
          z.object({
            variantId: z
              .string()
              .describe("Use this variant ID to add the modifier to cart"),
            title: z.string(),
            price: z.number(),
            hasNestedModifiers: z
              .boolean()
              .describe("If true, this option has its own modifier groups"),
          })
        ),
      })
    ),
    hasRequiredModifiers: z
      .boolean()
      .describe("Quick check: true if ANY modifier group is required"),
  }),
  execute: async ({ context }) => {
    // Fetch the variant details
    const variantResponse = await fetch(
      `${MEDUSA_URL}/store/v2/product-variants/${context.variantId}`,
      {
        headers: medusaHeaders,
      }
    );

    const variantData = await variantResponse.json();
    const variant = variantData.variant;

    // Get modifier group IDs from variant metadata
    const modifierGroupIds = variant.metadata?.modifier_groups || [];

    if (modifierGroupIds.length === 0) {
      return {
        variantId: variant.id,
        variantTitle: variant.title,
        modifierGroups: [],
        hasRequiredModifiers: false,
      };
    }

    const modifierGroupIdsParam = modifierGroupIds
      .map((id: string) => `id[]=${encodeURIComponent(id)}`)
      .join("&");
    const mgResponse = await fetch(
      `${MEDUSA_URL}/store/products?${modifierGroupIdsParam}`,
      {
        headers: medusaHeaders,
      }
    );

    const modifierGroupsData = await mgResponse.json();

    const modifierGroups = modifierGroupsData.products.map((mg: any) => {
      return {
        id: mg.id,
        title: mg.title,
        isRequired: mg.metadata?.is_required || false,
        isMultiple: mg.metadata?.is_multiple || false,
        options: mg.variants.map((v: any) => ({
          id: v.id,
          title: v.title,
          price: v.prices?.[0]?.amount || 0,
          hasNestedModifiers: (v.metadata?.modifier_groups || []).length > 0,
        })),
      };
    });

    const hasRequiredModifiers = modifierGroups.some(
      (mg: any) => mg.isRequired
    );

    return {
      variantId: variant.id,
      variantTitle: variant.title,
      modifierGroups,
      hasRequiredModifiers,
    };
  },
});
