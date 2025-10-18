import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { reinitializeCartWebSocket } from "../../../jobs/websocket";

export async function POST(req: MedusaRequest, res: MedusaResponse) {
    const cartId = await reinitializeCartWebSocket();

    res.json({ cartId: cartId });
}
