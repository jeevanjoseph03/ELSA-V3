import { useState, useRef, useCallback, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export interface AudioRecorderState {
    isRecording: boolean;
    audioBlob: Blob | null;
    volume: number;
}

const SILENCE_THRESHOLD = 0.02; // Tune this
const SILENCE_DURATION_MS = 800; // Snappier turn-taking (was 1500)

export function useAudioRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [volume, setVolume] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const { isListening, setIsProcessing, setIsListening } = useAppStore();

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            // Clean up context to release mic
            audioContextRef.current?.close();
            audioContextRef.current = null;
        }
    }, []);

    const analyzeAudio = useCallback(() => {
        if (!analyserRef.current || !isRecording) return;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        const average = sum / bufferLength / 255; // Normalized 0-1
        setVolume(average);

        // Silence Detection Logic
        if (average > SILENCE_THRESHOLD) {
            // User is speaking, clear silence timer
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }
        } else if (average < SILENCE_THRESHOLD && !silenceTimerRef.current && isRecording) {
            // Silence detected, start timer
            silenceTimerRef.current = setTimeout(() => {
                // Silence persisted, stop recording
                console.log("Silence detected, stopping...");
                stopRecording();
                setIsListening(false);
                setIsProcessing(true); // Trigger processing in the main loop
            }, SILENCE_DURATION_MS);
        }

        if (isRecording) {
            requestAnimationFrame(analyzeAudio);
        }
    }, [isRecording, setIsListening, setIsProcessing, stopRecording]);

    useEffect(() => {
        if (isRecording) {
            requestAnimationFrame(analyzeAudio);
        }
    }, [isRecording, analyzeAudio]);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContextRef.current = new AudioContext();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 256;
            source.connect(analyserRef.current);

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
                // Dispatch event or call callback with blob
                // For now we just log, but we'll likely expose an onStop callback
                console.log("Audio recorded size:", audioBlob.size);
                window.dispatchEvent(new CustomEvent('audio-recording-complete', { detail: audioBlob }));
            };

            mediaRecorder.start();
            setIsRecording(true);
            setIsListening(true);
            setVolume(0);

            // Safety timeout (max record time e.g. 10s)
            // setTimeout(() => stopRecording(), 10000);

        } catch (error) {
            console.error("Error accessing microphone:", error);
        }
    }, [setIsListening, stopRecording]); // Added missing Deps

    return {
        isRecording,
        volume,
        startRecording,
        stopRecording
    };
}
