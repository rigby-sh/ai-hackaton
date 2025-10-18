# 🚀 McDrive AI Setup Guide

Complete setup guide for the McDrive AI voice agent system.

## 📦 Prerequisites Checklist

Before starting, ensure you have:

- [ ] Node.js >= 20.9.0 installed
- [ ] PostgreSQL installed and running
- [ ] Medusa backend running (from `../medusa` directory)
- [ ] Anthropic API key ([Get one here](https://console.anthropic.com/))
- [ ] (Optional) ElevenLabs API key for voice integration
- [ ] (Optional) BetterStack API key for analytics

## 🔧 Step-by-Step Setup

### Step 1: Install Dependencies

```bash
cd mastra
npm install
```

This will install:

- `@mastra/core` - Core Mastra framework
- `@ai-sdk/anthropic` - Anthropic AI SDK
- `@mastra/rag` - RAG utilities
- `@mastra/pg` - PostgreSQL vector storage
- `ai` - AI SDK

### Step 2: Configure PostgreSQL

#### Option A: Local PostgreSQL

1. Install PostgreSQL (if not already installed):

   ```bash
   # macOS
   brew install postgresql@15
   brew services start postgresql@15

   # Ubuntu/Debian
   sudo apt install postgresql postgresql-contrib
   sudo systemctl start postgresql
   ```

2. Create database:

   ```bash
   psql postgres
   CREATE DATABASE mcdrive_vectors;
   \q
   ```

3. Install pgvector extension:
   ```bash
   psql mcdrive_vectors
   CREATE EXTENSION vector;
   \q
   ```

#### Option B: Use Supabase (Free Tier)

1. Go to [Supabase](https://supabase.com) and create a project
2. Get your connection string from Project Settings → Database
3. Enable pgvector extension in SQL Editor:
   ```sql
   CREATE EXTENSION vector;
   ```

### Step 3: Configure Environment Variables

Create a `.env` file in the `mastra/` directory:

```bash
# Copy and fill in your values
cat > .env << 'EOF'
# Required: Anthropic API Key (for Claude 3.5 Sonnet agent)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Required: OpenAI API Key (for text embeddings)
OPENAI_API_KEY=sk-xxxxx

# Required: Medusa Backend Configuration
MEDUSA_BACKEND_URL=http://localhost:9000
MEDUSA_PUBLISHABLE_KEY=pk_xxxxx
MEDUSA_REGION_ID=reg_xxxxx

# Required: PostgreSQL Connection String
# Local: postgresql://username:password@localhost:5432/mcdrive_vectors
# Supabase: postgresql://postgres:[password]@[project-ref].supabase.co:5432/postgres
POSTGRES_CONNECTION_STRING=postgresql://postgres:password@localhost:5432/mcdrive_vectors

# Optional: ElevenLabs for voice
ELEVENLABS_API_KEY=your_key_here

# Optional: BetterStack for analytics
BETTERSTACK_API_KEY=your_key_here
EOF
```

**Get your Anthropic API key:**

1. Go to https://console.anthropic.com/
2. Create an account or sign in
3. Navigate to API Keys
4. Create a new key
5. Copy and paste into `.env`

**Get your OpenAI API key:**

1. Go to https://platform.openai.com/api-keys
2. Create an account or sign in
3. Click "Create new secret key"
4. Copy and paste into `.env`

**Note:** We use **Anthropic Claude 3.5 Sonnet** for the sales agent (the best conversational AI) and **OpenAI embeddings** for RAG (since Anthropic doesn't provide embedding models).

### Step 4: Start Medusa Backend

In a **separate terminal**, navigate to the Medusa directory and start it:

```bash
cd ../medusa
npm run dev
```

Wait until you see:

```
✔ Server is ready on port 9000
```

### Step 5: Seed Medusa with Products

In another terminal:

```bash
cd ../medusa
npx medusa exec src/scripts/seed-menu.ts
```

This will populate Medusa with:

- 3 Burger variants (Classic, Cheese, Veggie)
- Fries (Small, Medium, Large)
- Drinks (Small, Medium, Large)
- Modifier groups (Sauces, Add-ons, etc.)

### Step 6: Initialize Product RAG

Back in the `mastra/` directory:

```bash
cd ../mastra
npx tsx src/mastra/rag/setup-product-rag.ts
```

You should see:

```
🔄 Fetching products from Medusa...
✅ Fetched 13 products
📝 Preparing products for embedding...
📦 Created 26 chunks from products
🧠 Generating embeddings with Anthropic...
✅ Generated 26 embeddings
💾 Storing embeddings in PostgreSQL...
✅ Product RAG setup complete!
```

### Step 7: Start Mastra

```bash
npm run dev
```

You should see:

```
🚀 Mastra server running on http://localhost:4111
```

### Step 8: Test the Sales Agent

#### Option A: Using the Example Script

```bash
npx tsx src/examples/sales-agent-example.ts
```

#### Option B: Using Mastra UI

1. Open http://localhost:4111 in your browser
2. Navigate to Agents → salesAgent
3. Try these test messages:
   - "I want a burger"
   - "What's in my cart?"
   - "I'd like fries and a drink"

#### Option C: Using curl

```bash
curl -X POST http://localhost:4111/api/agents/salesAgent/generate \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {
        "role": "user",
        "content": "Cart ID: test_cart. Customer says: I want a burger"
      }
    ]
  }'
```

## 🎤 Integrating with ElevenLabs Voice Agent

### Step 1: Create ElevenLabs Agent

1. Go to [ElevenLabs](https://elevenlabs.io/)
2. Create a new Conversational AI agent
3. Configure the agent settings:
   - **Voice**: Choose a friendly voice
   - **Language**: English
   - **System Prompt**:
     ```
     You are a friendly McDrive voice assistant. Your role is to:
     1. Listen to customer orders
     2. Send their request to the sales AI agent
     3. Speak the agent's recommendations naturally
     4. Confirm additions to cart
     5. Complete the order
     ```

### Step 2: Set Up Webhook Integration

In ElevenLabs, configure webhook to point to your Mastra API:

```
POST https://your-domain.com/api/sales-agent/chat
```

Or use ngrok for local testing:

```bash
# In a new terminal
ngrok http 4111

# Use the ngrok URL in ElevenLabs
# e.g., https://abc123.ngrok.io/api/sales-agent/chat
```

### Step 3: Create API Endpoint

Create a simple Express server to bridge ElevenLabs and Mastra:

```bash
npm install express
```

Create `src/server.ts`:

```typescript
import express from "express";
import { mastra } from "./mastra/index";

const app = express();
app.use(express.json());

app.post("/api/sales-agent/chat", async (req, res) => {
  const { cartId, message, history } = req.body;

  const agent = mastra.getAgent("salesAgent");
  const response = await agent.generate([
    ...(history || []),
    {
      role: "user",
      content: `Cart ID: ${cartId}. Customer says: "${message}"`,
    },
  ]);

  res.json({
    response: response.text,
    toolCalls: response.toolCalls,
  });
});

app.listen(3000, () => {
  console.log("Bridge server running on port 3000");
});
```

## 📊 Setting Up Analytics (Optional)

### With BetterStack

1. Sign up at [BetterStack](https://betterstack.com/)
2. Create a new source
3. Add the API key to your `.env`
4. Track metrics:
   - Upsell acceptance rate
   - Average cart value increase
   - Most effective sales strategies

Example tracking code:

```typescript
// Track when customer accepts upsell
await logToBetterStack({
  event: "upsell_accepted",
  strategy: "upsizing",
  product: "Large Drink",
  additionalRevenue: 2.0,
  cartId: cartId,
});
```

## 🧪 Testing Scenarios

Test these scenarios to verify everything works:

### Basic Order Flow

```
Customer: "I want a burger"
Agent: [Searches products, suggests options]
Customer: "Classic burger, please"
Agent: [Suggests meal deal]
Customer: "Yes, large meal"
Agent: [Adds to cart, suggests drink upgrade]
```

### Upselling Test

```
Customer: "Small fries"
Agent: "Medium fries are only $2 more and give you 50% more. Upgrade?"
Customer: "Sure"
Agent: [Updates cart]
```

### Cart Management

```
Customer: "What's in my cart?"
Agent: [Lists items with prices]
Customer: "Remove the drink"
Agent: [Removes item]
```

## 🔍 Troubleshooting

### "Cannot connect to PostgreSQL"

**Solution:**

```bash
# Check if PostgreSQL is running
pg_isready

# Check connection string format
# Should be: postgresql://user:password@host:port/database

# Test connection
psql $POSTGRES_CONNECTION_STRING
```

### "Medusa API returns 404"

**Solution:**

1. Ensure Medusa is running: `cd ../medusa && npm run dev`
2. Verify URL in `.env`: `MEDUSA_BACKEND_URL=http://localhost:9000`
3. Test manually: `curl http://localhost:9000/store/products`

### "Anthropic API error"

**Solution:**

1. Check API key in `.env`
2. Verify you have API credits: https://console.anthropic.com/
3. Check rate limits

### "No products found in RAG"

**Solution:**

1. Re-run seed: `cd ../medusa && npx medusa exec src/scripts/seed-menu.ts`
2. Re-initialize RAG: `cd ../mastra && npx tsx src/mastra/rag/setup-product-rag.ts`
3. Verify embeddings: Check PostgreSQL for vector data

### "Agent not responding correctly"

**Solution:**

1. Check agent logs in terminal
2. Verify all tools are loaded: `curl http://localhost:4111/api/tools`
3. Test individual tools via API
4. Review agent instructions in `src/mastra/agents/sales-agent.ts`

## 📝 Next Steps

After setup is complete:

1. **Customize Sales Strategies**: Edit `src/mastra/agents/sales-agent.ts`
2. **Add More Products**: Update Medusa seed script
3. **Implement Analytics**: Integrate BetterStack tracking
4. **Deploy**: Use Vercel, Railway, or your preferred platform
5. **Connect Voice**: Integrate with ElevenLabs voice agent

## 🎯 Demo Preparation

For the hackathon demo:

1. **Prepare test scenarios** with clear before/after cart values
2. **Show multiple strategies** in action
3. **Demonstrate voice integration** if ready
4. **Display analytics** showing effectiveness
5. **Highlight 4 sponsors**: Mastra, Anthropic, ElevenLabs, BetterStack

## 🤝 Need Help?

- Mastra docs: https://mastra.ai/docs
- Anthropic docs: https://docs.anthropic.com
- Medusa docs: https://docs.medusajs.com
- ElevenLabs docs: https://elevenlabs.io/docs

---

Good luck with your hackathon! 🚀
