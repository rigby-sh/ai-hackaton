import { MedusaContainer } from "@medusajs/framework/types";
import { createProductCategoriesWorkflow } from "@medusajs/medusa/core-flows";
import { WebSocketServer } from "ws";

export default async function websocketJob(container: MedusaContainer) {
    const logger = container.resolve("logger");

    const port = parseInt(process.env.WEBSOCKET_PORT || "8080", 10);

    const wss = new WebSocketServer({ port });

    wss.on("listening", () => {
        logger.info(`[WEBSOCKET JOB] WebSocket server started on port ${port}`);
    });

    wss.on("connection", (ws) => {
        logger.info("[WEBSOCKET JOB] New client connected");

        ws.on("message", async (message) => {
            logger.info(`[WEBSOCKET JOB] Received: ${message}`);

            // const { result } = await createProductCategoriesWorkflow(
            //     container
            // ).run({
            //     input: {
            //         product_categories: [
            //             {
            //                 name: "Test Category",
            //             },
            //         ],
            //     },
            // });

            // logger.info(
            //     `[WEBSOCKET JOB] Response: ${result[0].name} - ${result[0].id}`
            // );
        });

        ws.on("close", () => {
            logger.info("[WEBSOCKET JOB] Client disconnected");
        });

        ws.on("error", (error) => {
            logger.error(`[WEBSOCKET JOB] WebSocket error: ${error.message}`);
        });
    });

    wss.on("error", (error) => {
        logger.error(`[WEBSOCKET JOB] Server error: ${error.message}`);
    });

    logger.info("[WEBSOCKET JOB] WebSocket server initialized!");
}

export const config = {
    name: "websocket-server",
    schedule: "* * * * *",
    numberOfExecutions: 1,
};
