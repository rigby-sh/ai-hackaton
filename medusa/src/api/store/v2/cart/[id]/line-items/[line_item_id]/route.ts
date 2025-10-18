import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { removeFromCartWithModifierWorkflow } from "../../../../../../../workflows/remove-from-cart-workflow";

export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  await removeFromCartWithModifierWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      item_id: req.params.line_item_id,
    },
  });

  return res.json({
    cart: {
      id: req.params.id,
    },
  });
};
