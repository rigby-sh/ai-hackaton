import { embed } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { PgVector } from "@mastra/pg";

const POSTGRES_CONNECTION_STRING = process.env.POSTGRES_CONNECTION_STRING;
const INDEX_NAME = "mcdrive_products";

export interface ProductSearchResult {
  productId: string;
  productTitle: string;
  category: string;
  isModifierGroup: boolean;
  similarity: number;
  text: string;
  metadata: Record<string, any>;
}

export async function queryProducts(
  query: string,
  topK: number = 5,
  filterByCategory?: string
): Promise<ProductSearchResult[]> {
  if (!POSTGRES_CONNECTION_STRING) {
    throw new Error(
      "POSTGRES_CONNECTION_STRING environment variable is required"
    );
  }

  // Generate embedding for the query
  const { embedding } = await embed({
    value: query,
    model: anthropic.textEmbeddingModel("claude-3-5-sonnet-20241022"),
  });

  // Query the vector database
  const pgVector = new PgVector({
    connectionString: POSTGRES_CONNECTION_STRING,
  });

  const results = await pgVector.query({
    indexName: INDEX_NAME,
    queryVector: embedding,
    topK,
    filter: filterByCategory ? { category: filterByCategory } : undefined,
  });

  // Format and return results
  return results.map((result: any) => ({
    productId: result.metadata.productId,
    productTitle: result.metadata.productTitle,
    category: result.metadata.category,
    isModifierGroup: result.metadata.isModifierGroup,
    similarity: result.score,
    text: result.text || "",
    metadata: result.metadata,
  }));
}

export async function getProductsByCategory(
  category: string,
  limit: number = 10
): Promise<ProductSearchResult[]> {
  return queryProducts(`products in ${category} category`, limit, category);
}

export async function findUpsellOpportunities(
  currentProducts: string[],
  topK: number = 3
): Promise<ProductSearchResult[]> {
  const query = `complementary products and upgrades for ${currentProducts.join(", ")}`;
  return queryProducts(query, topK);
}

export async function findSimilarProducts(
  productName: string,
  topK: number = 3
): Promise<ProductSearchResult[]> {
  return queryProducts(`products similar to ${productName}`, topK);
}
