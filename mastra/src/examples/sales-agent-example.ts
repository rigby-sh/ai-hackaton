/**
 * Example: Using the Sales Agent
 *
 * This demonstrates how to integrate the McDrive sales agent
 * with an external voice agent (like ElevenLabs)
 */

import { mastra } from "../mastra/index";

async function testSalesAgent() {
  console.log("🚀 Testing McDrive Sales Agent\n");

  // Get the sales agent
  const agent = mastra.getAgent("salesAgent");

  if (!agent) {
    console.error("❌ Sales agent not found");
    return;
  }

  // Simulate a conversation with cart ID
  const cartId = "cart_123"; // In production, this comes from your session/cart system

  // Example 1: Customer wants a burger
  console.log('📱 Customer: "I want a burger"\n');

  try {
    const response1 = await agent.generate([
      {
        role: "user",
        content: `Cart ID: ${cartId}. Customer says: "I want a burger"`,
      },
    ]);

    console.log("🤖 Agent:", response1.text);
    console.log("\n--- Tools used ---");
    console.log(JSON.stringify(response1.toolCalls, null, 2));
    console.log("\n");
  } catch (error) {
    console.error("Error:", error);
  }

  // Example 2: Customer accepts recommendation
  console.log('📱 Customer: "Yes, make it a large meal"\n');

  try {
    const response2 = await agent.generate([
      {
        role: "user",
        content: `Cart ID: ${cartId}. Customer says: "I want a burger"`,
      },
      {
        role: "assistant",
        content:
          "Great choice! We have Classic, Cheese, and Veggie burgers. Would you like to make it a meal with fries and a drink?",
      },
      {
        role: "user",
        content: "Yes, make it a large meal",
      },
    ]);

    console.log("🤖 Agent:", response2.text);
    console.log("\n--- Tools used ---");
    console.log(JSON.stringify(response2.toolCalls, null, 2));
    console.log("\n");
  } catch (error) {
    console.error("Error:", error);
  }

  // Example 3: Get cart contents
  console.log('📱 Request: "What\'s in my cart?"\n');

  try {
    const response3 = await agent.generate([
      {
        role: "user",
        content: `Cart ID: ${cartId}. Customer asks: "What's in my cart?"`,
      },
    ]);

    console.log("🤖 Agent:", response3.text);
    console.log("\n");
  } catch (error) {
    console.error("Error:", error);
  }
}

/**
 * Example: Streaming responses (useful for voice agents)
 */
async function testStreamingResponse() {
  console.log("🚀 Testing Streaming Response\n");

  const agent = mastra.getAgent("salesAgent");
  if (!agent) {
    console.error("❌ Sales agent not found");
    return;
  }

  const cartId = "cart_456";

  console.log('📱 Customer: "I\'d like fries and a drink"\n');
  console.log("🤖 Agent (streaming): ");

  try {
    const stream = await agent.stream([
      {
        role: "user",
        content: `Cart ID: ${cartId}. Customer says: "I'd like fries and a drink"`,
      },
    ]);

    for await (const chunk of stream) {
      if (chunk.type === "text-delta") {
        process.stdout.write(chunk.textDelta);
      }
    }

    console.log("\n");
  } catch (error) {
    console.error("Error:", error);
  }
}

/**
 * Example: ElevenLabs Integration (Pseudo-code)
 *
 * This shows how you would integrate with ElevenLabs voice agent
 */
async function elevenLabsIntegrationExample() {
  // This is pseudo-code showing the integration pattern

  // 1. ElevenLabs receives voice input
  const customerSpeech = "I want a burger"; // From ElevenLabs STT

  // 2. Get cart from session
  const cartId = "user_session_cart_id";

  // 3. Call sales agent
  const agent = mastra.getAgent("salesAgent");
  const response = await agent.generate([
    {
      role: "user",
      content: `Cart ID: ${cartId}. Customer says: "${customerSpeech}"`,
    },
  ]);

  // 4. Send response back to ElevenLabs TTS
  const agentResponse = response.text;
  // elevenLabs.speak(agentResponse); // ElevenLabs TTS

  console.log("Integration flow:");
  console.log("1. Voice → ElevenLabs STT →", customerSpeech);
  console.log("2. Text → Sales Agent →", agentResponse);
  console.log("3. Text → ElevenLabs TTS → Voice");
}

/**
 * Example: REST API Integration
 *
 * Shows how to expose the agent via REST API for the voice agent
 */
function restAPIExample() {
  // Express.js example
  console.log(`
Example REST API Integration:

// In your Express.js server
import express from 'express';
import { mastra } from './mastra/index';

const app = express();
app.use(express.json());

// Endpoint for voice agent to call
app.post('/api/sales-agent/chat', async (req, res) => {
  const { cartId, message, conversationHistory } = req.body;
  
  const agent = mastra.getAgent('salesAgent');
  
  const messages = [
    ...conversationHistory,
    {
      role: 'user',
      content: \`Cart ID: \${cartId}. Customer says: "\${message}"\`,
    },
  ];
  
  const response = await agent.generate(messages);
  
  res.json({
    response: response.text,
    cartUpdated: response.toolCalls.some(t => 
      ['add-to-cart', 'update-cart-item'].includes(t.toolName)
    ),
  });
});

app.listen(3000);
  `);
}

// Run examples if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    console.log("=".repeat(60));
    console.log("  McDrive Sales Agent - Examples");
    console.log("=".repeat(60));
    console.log("\n");

    // Comment/uncomment the examples you want to run:

    await testSalesAgent();
    // await testStreamingResponse();
    // await elevenLabsIntegrationExample();
    // restAPIExample();

    console.log("=".repeat(60));
    console.log("  Examples completed!");
    console.log("=".repeat(60));
  })();
}
