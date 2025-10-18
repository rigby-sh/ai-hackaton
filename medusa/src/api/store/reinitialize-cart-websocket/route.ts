import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
    await reinitializeCartWebSocket();

    res.json({ cartId: cartId });
}
