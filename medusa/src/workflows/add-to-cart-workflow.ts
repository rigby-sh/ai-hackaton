import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { addToCartWorkflow } from "@medusajs/medusa/core-flows";

type WorkflowInput = {
  variant_id: string;
  quantity: number;
  cart_id: string;
  parent_line_item_id: string;
};

export const addToCartWithModifierWorkflow = createWorkflow(
  "add-to-cart-with-modifier-workflow",
  (input: WorkflowInput) => {
    addToCartWorkflow.runAsStep({
      input: {
        cart_id: input.cart_id,
        items: [
          {
            quantity: input.quantity,
            variant_id: input.variant_id,
            metadata: { parent_line_item_id: input.parent_line_item_id },
          },
        ],
      },
    });

    return new WorkflowResponse(void 0);
  }
);
