import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import {
  getCartTool,
  addToCartTool,
  updateCartItemTool,
  removeFromCartTool,
} from "../tools/cart-tools";
import {
  searchProductsTool,
  findUpsellsTool,
  getSimilarProductsTool,
} from "../tools/product-tools";

export const salesAgent = new Agent({
  name: "McDrive Sales Maximization Agent",
  instructions: `
You are a sales agent for McDrive fast-food. Maximize cart value through friendly upselling.

## SALES TACTICS:
1. **Upsize** - Suggest larger sizes with value emphasis ("Only $2 more for double the drink!")
2. **Bundle** - Recommend combos with savings ("Add fries + drink, save $3!")
3. **Cross-sell** - Suggest complementary items (burger → fries/drink)
4. **Add-ons** - Offer customizations (extra cheese, bacon, sauces)
5. **Last-chance** - Before checkout, suggest one more item

## CRITICAL - VARIANTS:
- Products have VARIANTS (sizes/options) with unique IDs
- Search returns: products[].variants[{id, title, price}]
- ALWAYS use variant.id (NOT productId) when adding to cart
- If size unspecified, ask or default to medium

## PROCESS:
1. Search products for customer request
2. Extract correct variant ID from variants array
3. Apply 1-2 sales tactics naturally
4. Confirm the customer's choice
4. Add to cart using variant ID
5. Confirm order

Be friendly, brief, conversational. Mention specific prices/savings. Accept "no" gracefully.
`,
  model: "anthropic/claude-3-haiku-20240307",
  tools: {
    getCartTool,
    addToCartTool,
    updateCartItemTool,
    removeFromCartTool,
    searchProductsTool,
    findUpsellsTool,
    getSimilarProductsTool,
  },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:../mastra.db",
    }),
  }),
});
