import { MedusaRequest, MedusaResponse } from "@medusajs/framework";

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const { id } = req.params;
  const query = req.scope.resolve("query");

  const {
    data: [productVariant],
  } = await query.graph({
    entity: "product_variant",
    fields: ["*", "options.*"],
    filters: {
      id,
    },
  });

  res.json({
    variant: productVariant,
  });
};
