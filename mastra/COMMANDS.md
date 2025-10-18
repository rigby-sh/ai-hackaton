# 📋 Command Reference - McDrive AI

Quick reference for all commands you'll need.

## 🚀 Initial Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
# Edit .env with your API keys

# 3. Initialize RAG (after Medusa is seeded)
npm run setup-rag

# 4. Start development server
npm run dev
```

## 🔄 Daily Development

```bash
# Start Mastra server
npm run dev

# Run example tests
npm run example

# Rebuild RAG after product changes
npm run setup-rag

# Build for production
npm run build

# Start production server
npm start
```

## 🧪 Testing

```bash
# Test sales agent
npm run example

# Test via curl
curl -X POST http://localhost:4111/api/agents/salesAgent/generate \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Cart ID: test. Customer says: I want a burger"}]}'

# List all agents
curl http://localhost:4111/api/agents

# List all tools
curl http://localhost:4111/api/tools
```

## 🗄️ Database

```bash
# Connect to PostgreSQL
psql $POSTGRES_CONNECTION_STRING

# Check vector extension
psql -c "SELECT * FROM pg_extension WHERE extname='vector';"

# View embeddings (in psql)
\dt
SELECT count(*) FROM mcdrive_products;
```

## 📦 Medusa Backend

```bash
# Start Medusa (from medusa directory)
cd ../medusa && npm run dev

# Seed products
cd ../medusa && npx medusa exec src/scripts/seed-menu.ts

# Check products
curl http://localhost:9000/store/products
```

## 🐛 Debugging

```bash
# Check environment variables
cat .env | grep -v "^#"

# Test Postgres connection
psql $POSTGRES_CONNECTION_STRING -c "SELECT 1;"

# Test Medusa connection
curl http://localhost:9000/health

# Check Anthropic API
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'

# View Mastra logs
npm run dev | tee mastra.log
```

## 📝 File Editing

```bash
# Edit sales agent strategies
vim src/mastra/agents/sales-agent.ts

# Modify cart tools
vim src/mastra/tools/cart-tools.ts

# Adjust product search
vim src/mastra/tools/product-tools.ts

# Update RAG logic
vim src/mastra/rag/query-products.ts
```

## 🌐 Port Reference

- **4111** - Mastra server
- **9000** - Medusa backend
- **5432** - PostgreSQL
- **3000** - Custom bridge server (if created)

## 🔑 Environment Variables

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-xxxxx
MEDUSA_BACKEND_URL=http://localhost:9000
POSTGRES_CONNECTION_STRING=postgresql://user:pass@localhost:5432/mcdrive_vectors

# Optional
ELEVENLABS_API_KEY=xxxxx
BETTERSTACK_API_KEY=xxxxx
```

## 📊 Monitoring

```bash
# Watch RAG performance
npm run dev | grep "similarity"

# Monitor tool calls
npm run dev | grep "toolCall"

# Track cart updates
npm run dev | grep "cart"
```

## 🚀 Deployment

```bash
# Build
npm run build

# Test production build
npm start

# Deploy to Vercel (example)
vercel --prod

# Deploy to Railway (example)
railway up
```

## 🆘 Emergency Fixes

```bash
# Reset RAG completely
psql $POSTGRES_CONNECTION_STRING -c "DROP TABLE IF EXISTS mcdrive_products CASCADE;"
npm run setup-rag

# Clear Mastra cache
rm -rf .mastra/

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Reset Medusa products
cd ../medusa
npx medusa exec src/scripts/seed-menu.ts
cd ../mastra
npm run setup-rag
```

## 📱 API Endpoints

### Mastra Endpoints

```
POST   /api/agents/salesAgent/generate  - Get response
POST   /api/agents/salesAgent/stream    - Stream response
GET    /api/agents                       - List agents
GET    /api/tools                        - List tools
```

### Custom Integration Example

```javascript
// POST /api/sales-agent/chat
{
  "cartId": "cart_123",
  "message": "I want a burger",
  "history": []
}
```

## 🎯 Demo Commands

```bash
# Full demo setup (run these in order)
npm install                              # 1. Install
npm run setup-rag                        # 2. Initialize RAG
npm run dev &                            # 3. Start server
npm run example                          # 4. Run demo

# Quick test
curl -X POST localhost:4111/api/agents/salesAgent/generate \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"I want a burger"}]}'
```

## 📚 Documentation

- `README.md` - Complete documentation
- `SETUP.md` - Detailed setup guide
- `QUICKSTART.md` - 5-minute setup
- `PROJECT_SUMMARY.md` - Project overview
- `COMMANDS.md` - This file

---

**Pro Tip**: Save these commands in your terminal history!

```bash
# Add to .zshrc or .bashrc for quick access
alias mcdrive-dev="cd ~/Desktop/ai-hackaton/mastra && npm run dev"
alias mcdrive-test="cd ~/Desktop/ai-hackaton/mastra && npm run example"
alias mcdrive-rag="cd ~/Desktop/ai-hackaton/mastra && npm run setup-rag"
```
