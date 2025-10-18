/**
 * Interactive Example: Real-time Conversation with the Sales Agent
 *
 * This demonstrates how you can interactively prompt the McDrive sales agent
 * via the terminal, asking questions and getting responses in real time.
 */

import { mastra } from "../mastra/index";
import { createCartImpl } from "../mastra/tools/cart-tools";
import readline from "readline";

async function interactiveSalesAgent() {
  console.log("🚀 Interactive McDrive Sales Agent\n");

  // Get the sales agent
  const agent = mastra.getAgent("salesAgent");

  if (!agent) {
    console.error("❌ Sales agent not found");
    return;
  }

  // Prepare a cart for the conversation
  const { cart } = await createCartImpl();
  const cartId = cart.id;

  // Create readline interface for user input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log(`💬 Start chatting with the sales agent! (type "exit" to quit)`);
  console.log(`(Your cart ID is: ${cartId})\n`);

  async function promptUser() {
    rl.question("You: ", async (userInput: string) => {
      if (userInput.trim().toLowerCase() === "exit") {
        rl.close();
        console.log("👋 Conversation ended.");
        return;
      }

      // Compose the user turn
      const response = await agent.generate([
        {
          role: "user",
          content: `Cart ID: ${cartId}. Customer says: "${userInput}"`,
        },
      ]);
      console.log("🤖 Agent:", response.text, "\n");
      promptUser();
    });
  }

  promptUser();
}

interactiveSalesAgent();
