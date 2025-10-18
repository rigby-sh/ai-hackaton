import "dotenv/config";

const publishableKey = process.env.MEDUSA_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error("MEDUSA_PUBLISHABLE_KEY environment variable is required");
}

export const medusaHeaders = {
  "Content-Type": "application/json",
  "x-publishable-api-key": publishableKey,
};

interface MedusaProduct {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  metadata?: Record<string, any>;
  categories?: Array<{
    id: string;
    name: string;
  }>;
  variants?: Array<{
    id: string;
    title: string;
    prices: Array<{
      amount: number;
      currency_code: string;
    }>;
    options?: Record<string, string>;
    metadata?: Record<string, any>;
  }>;
}

interface MedusaProductsResponse {
  products: MedusaProduct[];
}

export async function fetchAllProducts(
  medusaUrl: string
): Promise<MedusaProduct[]> {
  try {
    const response = await fetch(`${medusaUrl}/store/products?limit=1000`, {
      headers: medusaHeaders,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = (await response.json()) as MedusaProductsResponse;
    return data.products;
  } catch (error) {
    console.error("Error fetching products from Medusa:", error);
    throw error;
  }
}

export function formatProductForRAG(product: MedusaProduct): string {
  const isModifierGroup = product.metadata?.is_modifier_group === true;

  if (isModifierGroup) {
    // Format modifier groups differently
    const modifiers =
      product.variants
        ?.map((v) => {
          const price = v.prices?.[0]?.amount || 0;
          return `- ${v.title}: $${(price / 100).toFixed(2)}`;
        })
        .join("\n") || "";

    return `
MODIFIER GROUP: ${product.title}
Type: ${product.metadata?.is_required ? "Required" : "Optional"} Modifier
Options:
${modifiers}
`.trim();
  }

  // Format regular products
  const category = product.categories?.[0]?.name || "Uncategorized";
  const variants =
    product.variants
      ?.map((v) => {
        const price = v.prices?.[0]?.amount || 0;
        const size = v.options?.Size || v.title;
        return `- ${size}: $${(price / 100).toFixed(2)}`;
      })
      .join("\n") || "";

  return `
PRODUCT: ${product.title}
Category: ${category}
Variants:
${variants}
${product.description ? `Description: ${product.description}` : ""}
`.trim();
}

export interface ProductDocument {
  id: string;
  title: string;
  category: string;
  text: string;
  isModifierGroup: boolean;
  metadata: Record<string, any>;
}

export function prepareProductsForEmbedding(
  products: MedusaProduct[]
): ProductDocument[] {
  return products.map((product) => ({
    id: product.id,
    title: product.title,
    category: product.categories?.[0]?.name || "Uncategorized",
    text: formatProductForRAG(product),
    isModifierGroup: product.metadata?.is_modifier_group === true,
    metadata: {
      thumbnail: product.thumbnail,
      variants: product.variants?.map((v) => ({
        id: v.id,
        title: v.title,
        price: v.prices?.[0]?.amount || 0,
        options: v.options,
      })),
      ...product.metadata,
    },
  }));
}
