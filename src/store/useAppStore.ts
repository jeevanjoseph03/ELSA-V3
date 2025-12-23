import { create } from 'zustand';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    isFinal?: boolean; // For streaming STT interim results
}

interface AppState {
    // Connection Status
    isReady: boolean;
    setIsReady: (ready: boolean) => void;

    // Interaction State
    isListening: boolean;
    isProcessing: boolean;
    isSpeaking: boolean;
    setIsListening: (listening: boolean) => void;
    setIsProcessing: (processing: boolean) => void;
    setIsSpeaking: (speaking: boolean) => void;

    // Transcript & Chat
    transcript: string;
    setTranscript: (text: string) => void;
    messages: Message[];
    addMessage: (message: Message) => void;
    setMessages: (messages: Message[]) => void;

    // Settings (Future proofing)
    voiceId: string;
    setVoiceId: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
    isReady: false,
    setIsReady: (val) => set({ isReady: val }),

    isListening: false,
    isProcessing: false,
    isSpeaking: false,
    setIsListening: (val) => set({ isListening: val }),
    setIsProcessing: (val) => set({ isProcessing: val }),
    setIsSpeaking: (val) => set({ isSpeaking: val }),

    transcript: "",
    setTranscript: (text) => set({ transcript: text }),

    messages: [],
    addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
    setMessages: (msgs) => set({ messages: msgs }),

    voiceId: "aura-asteria-en", // Deepgram Aura Voice
    setVoiceId: (id) => set({ voiceId: id }),
}));
