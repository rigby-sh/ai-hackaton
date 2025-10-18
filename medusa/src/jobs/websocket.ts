import { MedusaContainer } from "@medusajs/framework/types";
import { WebSocketServer, WebSocket } from "ws";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { mastra } from "../mastra";
import { createCartImpl } from "../mastra/tools/cart-tools";

const agent = mastra.getAgent("salesAgent");

if (!agent) {
    console.error("❌ Sales agent not found");
}

const elevenlabs = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY, // Very secure
});

export enum WebSocketAction {
    PLAY = "play",
    AUDIO_CHUNK = "audio_chunk",
}

// Split text into sentences for chunked streaming
function splitIntoSentences(text: string): string[] {
    // Split on sentence boundaries (., !, ?) but keep punctuation
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    return sentences.map((s) => s.trim()).filter((s) => s.length > 0);
}

async function streamAudioToWebSocket(
    text: string,
    ws: WebSocket,
    logger?: any
): Promise<void> {
    try {
        // Split text into sentences for faster initial response
        const sentences = splitIntoSentences(text);

        if (logger) {
            logger.info(
                `[WEBSOCKET] Streaming ${sentences.length} audio chunks`
            );
        }

        // Send start signal
        ws.send(
            JSON.stringify({
                type: "audio_stream_start",
                totalChunks: sentences.length,
            })
        );

        // Generate and send audio for each sentence
        for (let i = 0; i < sentences.length; i++) {
            const sentence = sentences[i];

            if (logger) {
                logger.info(
                    `[WEBSOCKET] Generating audio for chunk ${i + 1}/${
                        sentences.length
                    }: "${sentence}"`
                );
            }

            const audio = await elevenlabs.textToSpeech.convert(
                "JBFqnCBsd6RMkjVDRZzb", // voice_id
                {
                    text: sentence,
                    modelId: "eleven_flash_v2_5",
                    outputFormat: "mp3_44100_128",
                }
            );

            // Collect audio chunks from the stream
            const chunks: Buffer[] = [];
            for await (const chunk of audio) {
                chunks.push(Buffer.from(chunk));
            }
            const audioBuffer = Buffer.concat(chunks);

            if (logger) {
                logger.info(
                    `[WEBSOCKET] Sending audio chunk ${i + 1}/${
                        sentences.length
                    }: ${audioBuffer.length} bytes`
                );
            }

            // Send audio chunk with metadata
            ws.send(
                JSON.stringify({
                    type: "audio_chunk_meta",
                    chunkIndex: i,
                    totalChunks: sentences.length,
                    text: sentence,
                })
            );

            // Send actual audio data
            ws.send(audioBuffer);
        }

        // Send completion signal
        ws.send(
            JSON.stringify({
                type: "audio_stream_end",
            })
        );

        if (logger) {
            logger.info(`[WEBSOCKET] Audio streaming complete`);
        }
    } catch (error) {
        if (logger) {
            logger.error(
                `[WEBSOCKET] Error generating audio: ${error.message}`
            );
        }
        ws.send(
            JSON.stringify({
                type: "error",
                error: "Failed to generate audio",
            })
        );
    }
}

async function transcribeAudio(audioData: number[], logger?: any) {
    try {
        const audioBuffer = Buffer.from(audioData);

        if (logger) {
            logger.info(
                `[WEBSOCKET] Transcribing audio buffer of ${audioBuffer.length} bytes`
            );
        }

        // Create File object directly from buffer (no disk I/O needed)
        const file = new File(
            [new Uint8Array(audioBuffer)],
            `audio_${Date.now()}.webm`,
            {
                type: "audio/webm",
            }
        );

        const transcription = await elevenlabs.speechToText.convert({
            file: file,
            modelId: "scribe_v1",
            languageCode: "eng",
        });

        return transcription["text"];
    } catch (error) {
        if (logger) {
            logger.error(
                `[WEBSOCKET] Error transcribing audio: ${error.message}`
            );
        }
        return null;
    }
}

async function handleWebSocketMessage(
    data,
    ws: WebSocket,
    logger: any,
    cartId: string
) {
    if (data.type === "audio_chunk" && data.data) {
        console.time("transcribe audio");
        const transcription = await transcribeAudio(data.data, logger);
        console.timeEnd("transcribe audio");

        ws.send(JSON.stringify({ transcription }));

        logger.info(`[WEBSOCKET JOB] Transcription: ${transcription}`);

        console.time("generate response");
        const response = await agent.generate([
            {
                role: "user",
                content: `Cart ID: ${cartId}. Customer says: "${transcription}". Return response as JSON with: "text" (your response to speak) and "uiActions" (optional UI updates like updateCart).`,
            },
        ]);
        console.timeEnd("generate response");

        logger.info(`[WEBSOCKET JOB] Raw Response: ${response.text}`);

        try {
            // Parse the agent response as JSON
            const cleanedResponse = response.text
                .replace(/```json\n?/g, "")
                .replace(/```\n?/g, "")
                .trim();

            const agentResponse = JSON.parse(cleanedResponse);

            logger.info(
                `[WEBSOCKET JOB] Parsed Response: ${JSON.stringify(
                    agentResponse
                )}`
            );

            // Send JSON response to frontend
            ws.send(
                JSON.stringify({
                    type: "agent_response",
                    data: agentResponse,
                    sessionId: data.sessionId,
                })
            );

            // Stream audio from the text field
            if (agentResponse.text) {
                console.time("stream audio");
                await streamAudioToWebSocket(agentResponse.text, ws, logger);
                console.timeEnd("stream audio");
            }
        } catch (error) {
            logger.error(
                `[WEBSOCKET JOB] Failed to parse agent response: ${error.message}`
            );

            // Fallback: treat entire response as text
            console.time("stream audio");
            await streamAudioToWebSocket(response.text, ws, logger);
            console.timeEnd("stream audio");
        }
    }

    // TODO: Add other actions here
}

export default async function websocketJob(container: MedusaContainer) {
    const logger = container.resolve("logger");

    const port = parseInt(process.env.WEBSOCKET_PORT || "8080", 10);

    const wss = new WebSocketServer({ port });

    wss.on("listening", () => {
        logger.info(`[WEBSOCKET JOB] WebSocket server started on port ${port}`);
    });

    wss.on("connection", async (ws) => {
        logger.info("[WEBSOCKET JOB] New client connected");

        const { cart } = await createCartImpl();
        const cartId = cart.id;

        ws.send(
            JSON.stringify({
                cartId: cartId,
            })
        );

        ws.on("message", async (message) => {
            logger.info(`[WEBSOCKET JOB] Received`);

            try {
                const data = JSON.parse(message.toString());

                await handleWebSocketMessage(data, ws, logger, cartId);
            } catch (error) {
                logger.error(
                    `[WEBSOCKET JOB] Failed to parse message as JSON: ${error.message}`
                );
                ws.send(JSON.stringify({ error: "Invalid JSON format" }));
            }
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
