import "dotenv/config";
import { embedMany } from "ai";
import { PgVector } from "@mastra/pg";
import { MDocument } from "@mastra/rag";
import {
  fetchAllProducts,
  prepareProductsForEmbedding,
} from "../utils/medusa-client";
import { openai } from "../utils/openai";

export const pgVector = new PgVector({
  connectionString: process.env.POSTGRES_CONNECTION_STRING!,
});

const MEDUSA_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
const POSTGRES_CONNECTION_STRING = process.env.POSTGRES_CONNECTION_STRING;
const INDEX_NAME = "mcdrive_products";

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

  console.log("📝 Preparing products for embedding...");
  const productDocs = prepareProductsForEmbedding(products);

  // Create chunks for each product
  const allChunks = [];
  const allMetadata: any[] = [];

  for (const doc of productDocs) {
    // Create a document from the product text
    const mdoc = MDocument.fromText(doc.text);

    // Chunk the document
    const chunks = await mdoc.chunk({
      strategy: "recursive",
      size: 512,
      overlap: 50,
    });

    // Store chunks and their metadata
    for (const chunk of chunks) {
      allChunks.push(chunk);
      allMetadata.push({
        productId: doc.id,
        productTitle: doc.title,
        category: doc.category,
        isModifierGroup: doc.isModifierGroup,
        ...doc.metadata,
      });
    }
  }

  console.log(`📦 Created ${allChunks.length} chunks from products`);

  console.log("🧠 Generating embeddings with OpenAI...");
  const { embeddings } = await embedMany({
    values: allChunks.map((chunk) => chunk.text),
    model: openai.embedding("text-embedding-3-small"),
  });

  console.log(`✅ Generated ${embeddings.length} embeddings`);

  console.log("💾 Storing embeddings in PostgreSQL...");
  // Prepare vectors with metadata
  const vectors = embeddings.map((embedding, index) => ({
    id: `${allMetadata[index].productId}_${index}`,
    values: embedding,
    metadata: allMetadata[index],
  }));

  await pgVector.upsert({
    indexName: INDEX_NAME,
    vectors: vectors.map((v) => v.values),
  });

  console.log("✅ Product RAG setup complete!");
  console.log(`📊 Indexed ${vectors.length} product vectors`);

  return {
    productsCount: products.length,
    chunksCount: allChunks.length,
    vectorsCount: vectors.length,
  };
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
