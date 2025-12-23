
import { useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { transcribeAudio } from "@/services/groq"; // STT stays client-side for now
import { getAIResponseStream } from "@/services/api"; // LLM moves to Backend
import { speakText, cancelSpeech } from "@/services/tts";

export function useElsa() {
    const {
        setIsProcessing,
        setIsListening,
        setIsSpeaking,
        addMessage,
        messages,
        setTranscript,
        isSpeaking
    } = useAppStore();

    const { startRecording, stopRecording, isRecording, volume } = useAudioRecorder();
    const isInterruptedRef = useRef(false);

    // Monitor for interruptions
    useEffect(() => {
        if (isSpeaking && volume > 0.05) { // Interruption threshold
            // Debounce/Check duration could be added here to avoid accidental triggers
            console.log("Interruption detected!");
            cancelSpeech();
            setIsSpeaking(false);
            isInterruptedRef.current = true;
            // Ideally, we start listening immediately
            startRecording();
        }
    }, [isSpeaking, volume, startRecording, setIsSpeaking]);


    const handleAudioStop = useCallback(async (audioBlob: Blob) => {
        if (isInterruptedRef.current) {
            isInterruptedRef.current = false;
            return;
        }

        try {
            setIsProcessing(true);
            setTranscript("");

            // 1. STT
            const userText = await transcribeAudio(audioBlob);
            if (!userText.trim()) {
                setIsProcessing(false);
                setIsListening(true); // Go back to listening
                startRecording();
                return;
            }

            setTranscript(userText);
            addMessage({ role: "user", content: userText });

            // 2. LLM Streaming
            const apiMessages = [...messages, { role: "user", content: userText }]
                .map(m => ({ role: m.role as "user" | "assistant" | "system", content: m.content }));

            if (apiMessages.length === 0 || apiMessages[0].role !== 'system') {
                apiMessages.unshift({
                    role: "system",
                    content: "You are ELSA, a non-judgmental and compassionate AI confidante. Your primary goal is to provide a safe, private space for the user to unburden themselves. When the user faces decisions, help them weigh options objectively and ask clarifying questions rather than giving direct orders. Be warm, patient, and conversational. Keep responses concise."
                });
            }

            let fullResponse = "";
            let sentenceBuffer = "";
            setIsProcessing(false);
            setIsSpeaking(true);

            const stream = getAIResponseStream(apiMessages);

            for await (const chunk of stream) {
                if (isInterruptedRef.current) {
                    break;
                }

                fullResponse += chunk;
                sentenceBuffer += chunk;

                // Simple sentence detection
                if (/[.!?]/.test(chunk) || sentenceBuffer.length > 50 && /[,:;]/.test(chunk)) {
                    await speakText(sentenceBuffer.trim());
                    sentenceBuffer = "";
                }
            }

            // Speak remaining buffer
            if (sentenceBuffer.trim() && !isInterruptedRef.current) {
                await speakText(sentenceBuffer.trim());
            }

            addMessage({ role: "assistant", content: fullResponse });

        } catch (error) {
            console.error("Conversation Error:", error);
        } finally {
            setIsProcessing(false);
            setIsSpeaking(false);
            // Resume listening logic handled by interruption or manual toggle usually, 
            // but for "Talkie" mode we restart here:
            if (!isInterruptedRef.current) {
                startRecording();
                setIsListening(true);
            }
        }
    }, [messages, addMessage, setIsProcessing, setIsSpeaking, setTranscript, startRecording, setIsListening]);

    useEffect(() => {
        const handleEvent = (e: Event) => {
            const customEvent = e as CustomEvent<Blob>;
            handleAudioStop(customEvent.detail);
        };

        window.addEventListener('audio-recording-complete', handleEvent);
        return () => window.removeEventListener('audio-recording-complete', handleEvent);
    }, [handleAudioStop]);

    const toggleListening = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    return { isRecording, volume, toggleListening };
}
