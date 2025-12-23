import Groq from "groq-sdk";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

if (!GROQ_API_KEY) {
    console.warn("Missing VITE_GROQ_API_KEY in .env");
}

const groq = new Groq({
    apiKey: GROQ_API_KEY,
    dangerouslyAllowBrowser: true, // Only if running client-side, ideally proxy this
});

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
    try {
        const file = new File([audioBlob], "input.wav", { type: "audio/wav" });

        const transcription = await groq.audio.transcriptions.create({
            file: file,
            model: "whisper-large-v3",
            response_format: "text",
            temperature: 0.0,
        });

        return transcription as unknown as string; // SDK returns string for response_format: 'text'
    } catch (error) {
        console.error("Groq STT Error:", error);
        throw error;
    }
};

export const getAIResponse = async (
    messages: { role: "system" | "user" | "assistant"; content: string }[]
): Promise<string> => {
    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: messages,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_tokens: 1024,
        });

        return chatCompletion.choices[0]?.message?.content || "";
    } catch (error) {
        console.error("Groq LLM Error:", error);
        throw error;
    }
};

export const getAIResponseStream = async function* (
    messages: { role: "system" | "user" | "assistant"; content: string }[]
): AsyncGenerator<string, void, unknown> {
    try {
        const stream = await groq.chat.completions.create({
            messages: messages,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_tokens: 1024,
            stream: true,
        });

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
                yield content;
            }
        }
    } catch (error) {
        console.error("Groq LLM Stream Error:", error);
        throw error;
    }
};
