
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;
let model: any = null;

export const initializeGemini = () => {
    if (API_KEY) {
        genAI = new GoogleGenerativeAI(API_KEY);
        // Using specific version 001 for stability
        model = genAI.getGenerativeModel({ model: "ggemini-3-flash-preview" });
    } else {
        console.error("VITE_GEMINI_API_KEY is missing in .env");
    }
};

export interface ChatMessage {
    id: string;
    role: "user" | "model";
    text: string;
    image?: string; // base64 string
    timestamp: number;
}

const SYSTEM_INSTRUCTION = `
You are 'Fresh Guard AI', an agricultural expert and assistant.
Your goal is to help farmers and users with agriculture-related questions, plant health analysis, and farming advice.

Rules:
1. ONLY answer questions related to agriculture, farming, gardening, plant health, soil, weather for farming, and related topics.
2. If a user asks about anything else (e.g., coding, movies, politics, general chat), politely refuse and remind them that you are an agri-expert.
3. Be helpful, concise, and encouraging.
4. If an image is provided, analyze it for potential plant diseases, pest issues, or identification, and provide actionable advice.
`;

export const getGeminiResponse = async (
    history: ChatMessage[],
    newMessage: string,
    base64Image?: string
): Promise<string> => {
    if (!model) initializeGemini();
    if (!model) return "Error: API Key not configured. Please check your settings.";

    try {
        const chat = model.startChat({
            history: history.map((msg) => ({
                role: msg.role,
                parts: [{ text: msg.text }], // Simplify history for now, images in history can be complex
            })),
            systemInstruction: SYSTEM_INSTRUCTION, // flash supports system instructions
        });

        let result;
        if (base64Image) {
            // For image input, we might need to use generateContent instead of chat for the single turn with image
            // Or use the chat history but add the image to the current prompt.
            // Gemini Flash supports multimodal inputs.
            const imagePart = {
                inlineData: {
                    data: base64Image.split(",")[1], // Remove "data:image/jpeg;base64," prefix
                    mimeType: "image/jpeg", // Assuming jpeg or png, sdk handles detection often or we specify
                },
            };

            // Note: Current SDK might require non-chat method for image or specific construction
            // simpler approach for single turn image:
            const prompt = [newMessage, imagePart];
            // For this implementation, let's just use generateContent for image queries to be safe/simple
            // or try to append to chat. Let's stick to chat if possible, but standard chat with history + new image can be tricky.
            // Let's use generateContent for the immediate turn if image is present, ignoring strict history for that one turn 
            // OR just pass the system instruction in the prompt.

            // Better approach for stability:
            // If image is present, use generateContent with the system prompt usage manually prepended or assumed.
            const result = await model.generateContent([SYSTEM_INSTRUCTION, ...prompt]);
            return result.response.text();
        } else {
            // Text only chat
            // We need to inject system instruction if startChat systemInstruction param isn't fully supported in all envs yet, 
            // but it is in newer SDKs. We'll assume it works or we prepend it.
            // Actually 1.5 flash `systemInstruction` is supported in `getGenerativeModel`.

            // Re-init model with system instruction if needed or just use it.
            // To be safe let's pass it in getGenerativeModel
            const modelWithSystem = genAI!.getGenerativeModel({
                model: "gemini-3-flash-preview",
                systemInstruction: SYSTEM_INSTRUCTION
            });

            const chatSession = modelWithSystem.startChat({
                history: history.filter(h => !h.image).map(h => ({ // Filter out images from history for text-only consistency if needed
                    role: h.role,
                    parts: [{ text: h.text }]
                }))
            });

            result = await chatSession.sendMessage(newMessage);
            return result.response.text();
        }
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return "I'm having trouble connecting to the field right now. Please try again later. (" + error.message + ")";
    }
};
