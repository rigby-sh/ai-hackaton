import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import {
  completeCartWorkflow,
  createPaymentCollectionForCartWorkflow,
  createPaymentSessionsWorkflow,
} from "@medusajs/medusa/core-flows";

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const cartId = req.params.id;

  const { result: paymentCollection } =
    await createPaymentCollectionForCartWorkflow(req.scope).run({
      input: {
        cart_id: cartId,
      },
    });

  await createPaymentSessionsWorkflow(req.scope).run({
    input: {
      provider_id: "pp_system_default",
      payment_collection_id: paymentCollection.id,
    },
  });

  await completeCartWorkflow(req.scope).run({
    input: {
      id: cartId,
    },
  });

  return res.json({
    cart: {
      id: cartId,
    },
  });
};
