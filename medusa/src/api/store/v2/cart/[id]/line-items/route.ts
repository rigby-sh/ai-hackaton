import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { addToCartWithModifierWorkflow } from "../../../../../../workflows/add-to-cart-workflow";

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const body = req.body as {
    variant_id: string;
    quantity: number;
    parent_line_item_id: string;
  };

  await addToCartWithModifierWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      variant_id: body.variant_id,
      quantity: body.quantity,
      parent_line_item_id: body.parent_line_item_id,
    },
  });

  return res.json({
    cart: {
      id: req.params.id,
    },
  });
};
