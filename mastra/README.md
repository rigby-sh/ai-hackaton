# McDrive AI Sales Agent - Mastra Configuration

This is the Mastra backend for the McDrive AI voice agent system, featuring a Claude-powered sales maximization agent with RAG (Retrieval Augmented Generation) for product knowledge.

## 🎯 Features

- **Sales Maximization Agent**: Claude 3.5 Sonnet agent with 8 proven upselling strategies
- **Product RAG System**: Vector-based semantic search for products using Anthropic embeddings
- **Cart Management Tools**: Complete integration with Medusa e-commerce backend
- **Product Search Tools**: Intelligent product recommendations and upselling suggestions

## 📋 Prerequisites

- Node.js >= 20.9.0
- PostgreSQL database (for vector embeddings)
- Medusa backend running
- Anthropic API key

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Anthropic API Configuration (for Claude 3.5 Sonnet agent)
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# OpenAI API Configuration (for embeddings)
OPENAI_API_KEY=your_openai_api_key_here

# Medusa Backend Configuration
MEDUSA_BACKEND_URL=http://localhost:9000
MEDUSA_PUBLISHABLE_KEY=your_medusa_publishable_key
MEDUSA_REGION_ID=your_region_id

# PostgreSQL Vector Database Configuration
POSTGRES_CONNECTION_STRING=postgresql://user:password@localhost:5432/mcdrive_vectors

# Optional: ElevenLabs Configuration (for voice agent integration)
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# Optional: BetterStack Configuration (for analytics)
BETTERSTACK_API_KEY=your_betterstack_api_key_here
```

### 3. Set Up PostgreSQL Vector Database

Make sure you have PostgreSQL running and create a database for vectors:

```sql
CREATE DATABASE mcdrive_vectors;
```

### 4. Initialize Product RAG

Fetch products from Medusa and create embeddings:

```bash
npx tsx src/mastra/rag/setup-product-rag.ts
```

This will:

- Fetch all products from your Medusa backend
- Create text chunks from product data
- Generate embeddings using Anthropic
- Store vectors in PostgreSQL

### 5. Start Mastra

```bash
npm run dev
```

## 🏗️ Architecture

### Sales Agent (`salesAgent`)

The core AI agent that maximizes cart value through intelligent upselling. It uses:

**8 Sales Strategies:**

1. **Upsizing** - Suggest larger sizes with value emphasis
2. **Bundling** - Recommend meal deals and combos
3. **Cross-selling** - Suggest complementary items
4. **Promotional Offers** - Create urgency with special deals
5. **Premium Items** - Introduce higher-value products
6. **Quantity Increase** - Suggest buying more
7. **Add-ons & Customization** - Offer extras and upgrades
8. **Last-chance Upsell** - Final recommendations before checkout

**Available Tools:**

- `getCartTool` - View current cart contents
- `addToCartTool` - Add items to cart
- `updateCartItemTool` - Update item quantities
- `removeFromCartTool` - Remove items
- `searchProductsTool` - Semantic product search
- `findUpsellsTool` - Get upsell recommendations
- `getSimilarProductsTool` - Find similar products

### RAG System

**Product Fetcher** (`src/mastra/utils/medusa-client.ts`)

- Fetches products from Medusa API
- Formats products for embedding
- Handles modifier groups and variants

**RAG Setup** (`src/mastra/rag/setup-product-rag.ts`)

- Chunks product data into embeddings
- Uses OpenAI's text-embedding-3-small model (Anthropic doesn't provide embeddings)
- Stores in PostgreSQL with pgvector

**Query System** (`src/mastra/rag/query-products.ts`)

- Semantic search for products
- Find upsell opportunities
- Discover similar products

### Cart Tools

All tools interact with Medusa's v2 API:

- `POST /store/v2/cart/line-items` - Add items
- `PATCH /store/v2/cart/line-items/:id` - Update items
- `DELETE /store/v2/cart/line-items/:id` - Remove items
- `GET /store/carts/:id` - Get cart

## 🔌 Integration with ElevenLabs Voice Agent

The sales agent is designed to work with ElevenLabs voice agent:

1. **Voice Agent** receives customer speech
2. **Voice Agent** sends text to this Mastra agent via API
3. **Sales Agent** analyzes request and uses tools:
   - Searches products via RAG
   - Finds upsell opportunities
   - Manages cart operations
4. **Sales Agent** returns recommendations
5. **Voice Agent** speaks response to customer

### Example Integration Flow

```
Customer: "I'd like a burger"
  ↓
Voice Agent (ElevenLabs)
  ↓
Sales Agent (Mastra)
  ↓ [uses searchProductsTool]
  ↓ [uses findUpsellsTool]
  ↓ [suggests: "Great! We have Classic, Cheese, and Veggie burgers.
      The Classic Burger is $15 for a single. Would you like to
      make it a meal with fries and a drink for just $9 more?"]
  ↓
Voice Agent speaks response
```

## 📊 Monitoring with BetterStack (Optional)

Track sales agent effectiveness:

- Acceptance rate of upsells
- Average cart value increase
- Most effective strategies
- Conversion metrics

## 🔧 Development

### Project Structure

```
mastra/
├── src/
│   └── mastra/
│       ├── agents/
│       │   ├── sales-agent.ts      # Main sales agent
│       │   └── weather-agent.ts    # Example agent
│       ├── tools/
│       │   ├── cart-tools.ts       # Cart management
│       │   ├── product-tools.ts    # Product search & recommendations
│       │   └── weather-tool.ts     # Example tool
│       ├── rag/
│       │   ├── setup-product-rag.ts   # Initialize RAG
│       │   └── query-products.ts      # Query utilities
│       ├── utils/
│       │   └── medusa-client.ts       # Medusa API client
│       └── index.ts                   # Main configuration
├── package.json
├── tsconfig.json
└── README.md
```

### Testing the Sales Agent

You can test the agent locally:

```typescript
import { mastra } from "./src/mastra/index";

const agent = mastra.getAgent("salesAgent");
const response = await agent.generate([
  {
    role: "user",
    content: "I want a burger and fries",
  },
]);

console.log(response);
```

## 🎯 Sales Agent Prompt Engineering

The sales agent is instructed to:

- Be natural and conversational (not pushy)
- Suggest 1-2 upsells per conversation stage
- Provide specific prices and savings
- Accept customer declines gracefully
- Calculate and mention dollar amounts
- Make suggestions feel personalized

**Goal**: Increase average order value by 30-50%

## 🛠️ Customization

### Adding New Sales Strategies

Edit `src/mastra/agents/sales-agent.ts` and add your strategy to the instructions:

```typescript
### 9. YOUR_STRATEGY_NAME
Description of when and how to use this strategy:
- Example suggestion 1
- Example suggestion 2
- Key points to emphasize
```

### Modifying Product Search

Edit `src/mastra/rag/query-products.ts` to customize:

- Similarity thresholds
- Result filtering
- Ranking algorithms

### Customizing Cart Operations

Edit `src/mastra/tools/cart-tools.ts` to modify:

- API endpoints
- Request/response formats
- Error handling

## 📝 API Endpoints

When running `npm run dev`, Mastra exposes:

- `POST /api/agents/salesAgent/generate` - Generate agent response
- `POST /api/agents/salesAgent/stream` - Stream agent response
- `GET /api/agents` - List all agents
- `GET /api/tools` - List all tools

## 🐛 Troubleshooting

### "POSTGRES_CONNECTION_STRING not found"

Make sure your `.env` file is in the correct location and has the connection string.

### "Failed to fetch products from Medusa"

Check that:

1. Medusa backend is running
2. `MEDUSA_BACKEND_URL` is correct
3. Products exist in Medusa

### "Anthropic API error"

Verify:

1. `ANTHROPIC_API_KEY` is valid
2. You have API credits
3. You're using the correct model name

## 📚 Additional Resources

- [Mastra Documentation](https://mastra.ai/docs)
- [Anthropic API Reference](https://docs.anthropic.com)
- [Medusa Documentation](https://docs.medusajs.com)
- [ElevenLabs Voice AI](https://elevenlabs.io/docs)

## 🤝 Contributing

This project is part of the AI Hackathon. Feel free to extend and improve!

## 📄 License

ISC

---

Built with ❤️ using Mastra, Claude 3.5 Sonnet, and Medusa
