// TODO: Implement Deepgram Aura API
// For now, we'll use a placeholder or browser speech synthesis as fallback

export const speakText = async (text: string): Promise<void> => {
    return new Promise((resolve) => {
        // Cancel anything currently playing first
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Try to select a better voice
        const voices = window.speechSynthesis.getVoices();
        // Prefer "Google US English", "Samantha", or "Daniel"
        const preferredVoice = voices.find(v =>
            v.name === 'Google US English' ||
            v.name === 'Samantha' ||
            v.name === 'Daniel' ||
            (v.lang.includes('en') && v.name.includes('Neural'))
        );

        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onend = () => {
            resolve();
        };

        utterance.onerror = (e) => {
            console.error("TTS Error:", e);
            resolve(); // Resolve anyway to avoid hanging
        };

        window.speechSynthesis.speak(utterance);
    });
};

export const cancelSpeech = () => {
    window.speechSynthesis.cancel();
};
