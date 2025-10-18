/**
 * Example: Using the Sales Agent
 *
 * This demonstrates how to integrate the McDrive sales agent
 * with an external voice agent (like ElevenLabs)
 */

import { mastra } from "../mastra/index";
import { createCartImpl } from "../mastra/tools/cart-tools";

async function testSalesAgent() {
  console.log("🚀 Testing McDrive Sales Agent\n");

  // Get the sales agent
  const agent = mastra.getAgent("salesAgent");

  if (!agent) {
    console.error("❌ Sales agent not found");
    return;
  }

  // Simulate a conversation with cart ID
  const { cart } = await createCartImpl();
  const cartId = cart.id;

  // Example 1: Customer wants a burger
  console.log('📱 Customer: "What burgers do you have?"\n');

  const response1 = await agent.generate([
    {
      role: "user",
      content: `Cart ID: ${cartId}. Customer says: "What burgers do you have?"`,
    },
  ]);

  console.log("🤖 Agent:", response1.text);

  console.log("\n");

  const response2 = await agent.generate([
    {
      role: "user",
      content: `Cart ID: ${cartId}. Customer says: "I want a classic burger"`,
    },
  ]);

  console.log("🤖 Agent:", response2.text);
}

testSalesAgent();
