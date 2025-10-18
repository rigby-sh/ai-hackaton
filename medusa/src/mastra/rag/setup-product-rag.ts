import "dotenv/config";
import { embed, embedMany } from "ai";
import { PgVector } from "@mastra/pg";
import { MDocument } from "@mastra/rag";
import {
  fetchAllProducts,
  prepareProductsForEmbedding,
} from "../utils/medusa-client";
import { openai } from "../utils/openai";

const MEDUSA_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
const POSTGRES_CONNECTION_STRING = process.env.POSTGRES_CONNECTION_STRING;
const INDEX_NAME = "mcdrive_products";

export async function generateEmbedding(chunk: string): Promise<number[]> {
  const { embedding } = await embed({
    value: chunk,
    model: openai.embedding("text-embedding-3-small"),
  });

  return embedding;
}

export const pgVector = new PgVector({
  connectionString: process.env.POSTGRES_CONNECTION_STRING!,
});

export async function storeProductEmbedding(
  embeddings: number[][],
  products: any[]
) {
  if (embeddings.length !== products.length) {
    throw new Error("Number of embeddings must match number of products");
  }

  const result = await pgVector.upsert({
    indexName: INDEX_NAME,
    vectors: embeddings,
    metadata: products,
  });

  return result;
}

export async function setupProductRAG() {
  if (!POSTGRES_CONNECTION_STRING) {
    throw new Error(
      "POSTGRES_CONNECTION_STRING environment variable is required"
    );
  }

  await pgVector.deleteIndex({
    indexName: INDEX_NAME,
  });

  await pgVector.createIndex({
    indexName: INDEX_NAME,
    dimension: 1536,
  });

  console.log("🔄 Fetching products from Medusa...");
  const products = await fetchAllProducts(MEDUSA_URL);
  console.log(`✅ Fetched ${products.length} products`);

  const embedings: number[][] = [];

  for (const product of prepareProductsForEmbedding(products)) {
    const embedding = await generateEmbedding(product.text);
    embedings.push(embedding);

    console.log(`✅ Generated embedding for ${product.title}`);
  }

  console.log(`✅ Storing ${embedings.length} embeddings in PostgreSQL...`);
  await storeProductEmbedding(embedings, products);
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  setupProductRAG()
    .then((result) => {
      console.log("\n🎉 Success!", result);
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n❌ Error:", error);
      process.exit(1);
    });
}
