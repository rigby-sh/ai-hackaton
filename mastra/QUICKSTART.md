# 🚀 Quick Start - McDrive AI

Get up and running in 5 minutes!

## ⚡ Fast Setup

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cat > .env << 'EOF'
ANTHROPIC_API_KEY=your_anthropic_api_key
OPENAI_API_KEY=your_openai_api_key
MEDUSA_BACKEND_URL=http://localhost:9000
MEDUSA_PUBLISHABLE_KEY=your_medusa_publishable_key
MEDUSA_REGION_ID=your_region_id
POSTGRES_CONNECTION_STRING=postgresql://user:password@localhost:5432/mcdrive_vectors
EOF

# 3. Make sure Medusa is running (in ../medusa directory)
cd ../medusa && npm run dev

# 4. Seed products (in another terminal)
cd ../medusa && npx medusa exec src/scripts/seed-menu.ts

# 5. Initialize RAG (back in mastra directory)
cd ../mastra && npm run setup-rag

# 6. Start Mastra
npm run dev

# 7. Test it!
npm run example
```

## 🎯 What You Get

### Sales Agent Features

- **8 upselling strategies** built-in
- **RAG-powered** product knowledge
- **Cart management** via Medusa API
- **Semantic product search**
- **Real-time recommendations**

### Example Interaction

```
Customer: "I want a burger"

Agent: "Great choice! We have Classic, Cheese, and Veggie burgers.
       The Classic Burger starts at $15. Would you like to make it
       a large meal with fries and a drink for just $9 more?"

Customer: "Yes, large meal please"

Agent: *adds items to cart*
       "Perfect! That's a Classic Burger Large Meal.
       Would you like to add any extras like bacon ($3) or
       extra cheese ($2)?"
```

## 📝 Key Files

```
mastra/
├── src/mastra/
│   ├── agents/
│   │   └── sales-agent.ts          ← Main sales agent
│   ├── tools/
│   │   ├── cart-tools.ts           ← Cart operations
│   │   └── product-tools.ts        ← Product search
│   ├── rag/
│   │   ├── setup-product-rag.ts    ← Initialize embeddings
│   │   └── query-products.ts       ← Query utilities
│   └── utils/
│       └── medusa-client.ts        ← Medusa API client
└── .env                             ← Your configuration
```

## 🔌 API Endpoints

Once running on `http://localhost:4111`:

```bash
# Chat with sales agent
curl -X POST http://localhost:4111/api/agents/salesAgent/generate \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{
      "role": "user",
      "content": "Cart ID: cart123. Customer says: I want a burger"
    }]
  }'

# List all agents
curl http://localhost:4111/api/agents

# List all tools
curl http://localhost:4111/api/tools
```

## 🎤 Voice Integration (ElevenLabs)

Simple webhook integration:

```javascript
// Your ElevenLabs webhook endpoint
app.post("/webhook/elevenlabs", async (req, res) => {
  const { text, sessionId } = req.body;

  // Call sales agent
  const agent = mastra.getAgent("salesAgent");
  const response = await agent.generate([
    {
      role: "user",
      content: `Cart ID: ${sessionId}. Customer says: "${text}"`,
    },
  ]);

  // Return to ElevenLabs for TTS
  res.json({
    text: response.text,
  });
});
```

## 📊 Sales Strategies

The agent uses these proven strategies automatically:

1. **Upsizing** - "Upgrade to large for just $2 more!"
2. **Bundling** - "Save $3 with our meal deal!"
3. **Cross-selling** - "Add fries to complete your meal?"
4. **Promotions** - "Buy 2, get 1 free today!"
5. **Premium items** - "Try our new Triple Burger!"
6. **Quantity increase** - "Get an extra for later?"
7. **Add-ons** - "Add bacon for just $3?"
8. **Last-chance** - "Anything else before we finish?"

## 🧪 Test Commands

```bash
# Test the agent
npm run example

# Re-initialize RAG (after product changes)
npm run setup-rag

# Start development server
npm run dev

# Build for production
npm run build
```

## 🐛 Quick Troubleshooting

| Issue                     | Solution                                     |
| ------------------------- | -------------------------------------------- |
| Can't connect to Postgres | Check `POSTGRES_CONNECTION_STRING` in `.env` |
| Can't reach Medusa        | Ensure Medusa is running on port 9000        |
| No products found         | Run `npm run setup-rag` again                |
| Anthropic API error       | Check your API key and credits               |

## 📚 Full Documentation

- **Detailed setup**: See `SETUP.md`
- **Code examples**: Check `src/examples/`
- **Architecture**: Read `README.md`

## 🎯 Demo Tips

For your hackathon demo:

1. **Show the flow**: Voice → Agent → Cart update
2. **Highlight upsells**: Before/after cart values
3. **Multiple strategies**: Demo 3-4 different approaches
4. **Mention sponsors**: Mastra, Anthropic, ElevenLabs, BetterStack

## 🚀 Next Steps

1. Customize sales strategies in `src/mastra/agents/sales-agent.ts`
2. Add more products in Medusa
3. Connect to ElevenLabs voice agent
4. Set up BetterStack analytics
5. Deploy to production

---

**Ready to maximize those cart values! 🎉**

Need help? Check `SETUP.md` for detailed instructions.
