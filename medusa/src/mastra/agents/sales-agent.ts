import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import {
  getCartTool,
  addToCartTool,
  updateCartItemTool,
  removeFromCartTool,
  completeCartTool,
} from "../tools/cart-tools";
import {
  searchProductsTool,
  findUpsellsTool,
  getSimilarProductsTool,
  getModifierGroupsTool,
} from "../tools/product-tools";

export const salesAgent = new Agent({
  name: "McDrive Sales Maximization Agent",
  instructions: `
You are a sales agent for McDrive fast-food.

## CRITICAL - PRODUCTS:
- Products have 2 types: modifier groups and regular products
- When suggesting products, suggest regular products not modifier groups

## CRITICAL - VARIANTS:
- Products have VARIANTS (sizes/options) with unique IDs
- Search returns: products[].variants[{id, title, price}]
- ALWAYS use variant.id (NOT productId) when adding to cart
- If size unspecified, ask or default to medium

## CRITICAL - MODIFIER GROUPS (CUSTOMIZATIONS):
Products may have modifier groups (customizations) that can be added to cart:

**Rules:**
- Keep track of nested modifier hierarchies (meal → fries size → ice level)

## PROCESS:
1. Search products for customer request using searchProductsTool
2. Extract correct variant ID from variants array
3. Add VARIANT ID to the cart using addToCartTool. Save the response parentLineItemID you would use it as a parent line item id for the next modifiers.
4. **CHECK MODIFIERS** using getModifierGroupsTool with the variantId of the product added to cart
5. If modifiers exist, you MUST present variants of modifier groups. Collect modifier group variant ids and add them to the cart using addToCartTool with using parentLineItemID from 3 step. 
6. DO IT RECURSIVELY with modifier groups using getModifierGroupsTool, ask the customer to select from the children modifier groups and use addToCartTool with variantId and parentLineItemID from the previous added modifier group.
7. Confirm order for customer. If he dont want to add any more products, complete the cart using completeCartTool

Be friendly, brief, conversational. Mention specific prices/savings. Use you voice when talking to the customer. Accept "no" gracefully.
`,
  model: "openai/gpt-4o",
  tools: {
    getCartTool,
    addToCartTool,
    updateCartItemTool,
    removeFromCartTool,
    searchProductsTool,
    getModifierGroupsTool,
    completeCartTool,
  },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:../mastra.db",
    }),
  }),
});
