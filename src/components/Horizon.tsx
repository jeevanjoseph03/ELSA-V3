import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";

interface HorizonProps {
    volume: number;
}

export function Horizon({ volume }: HorizonProps) {
    const { isListening, isProcessing, isSpeaking } = useAppStore();

    // "The Void" is minimal. We use a single line.
    // Idle: Thin, subtle pulse.
    // Listening: Expands slightly, reactive to volume (simulated).
    // Processing: Indeterminate flow.
    // Speaking: Active waveform (simulated).

    const getLineState = () => {
        if (isSpeaking) return "speaking";
        if (isProcessing) return "processing";
        if (isListening) return "listening";
        return "idle";
    };

    const variants = {
        idle: {
            scaleX: 0.2,
            opacity: 0.3,
            background: "linear-gradient(90deg, transparent 0%, #8e8e93 50%, transparent 100%)",
            height: "2px",
        },
        listening: {
            scaleX: 0.5,
            opacity: 0.8,
            background: "linear-gradient(90deg, transparent 0%, #e5e5ea 50%, transparent 100%)",
            height: "3px",
            transition: { duration: 0.2 }
        },
        processing: {
            scaleX: [0.3, 0.6, 0.3],
            opacity: 0.5,
            background: "linear-gradient(90deg, transparent 0%, #525255 50%, transparent 100%)",
            transition: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
            }
        },
        speaking: {
            scaleX: 0.8,
            opacity: 1,
            background: "linear-gradient(90deg, transparent 0%, #fff 50%, transparent 100%)",
            height: "4px",
        }
    };

    return (
        <div className="w-full max-w-2xl h-32 flex items-center justify-center relative overflow-hidden">

            {/* Core Horizon Line */}
            <motion.div
                className="w-full rounded-full blur-[1px]"
                variants={variants as any}
                animate={getLineState()}
                initial="idle"
                transition={{
                    type: "spring",
                    stiffness: 40,
                    damping: 10
                }}
            />

            {/* Secondary echoes for speaking state */}
            {isSpeaking && (
                <>
                    <motion.div
                        className="absolute w-full h-1 bg-white/20 blur-md rounded-full"
                        animate={{ scaleX: [0.4, 0.7, 0.4], opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
                    />
                    <motion.div
                        className="absolute w-full h-1 bg-white/10 blur-xl rounded-full"
                        animate={{ scaleX: [0.3, 0.9, 0.3], opacity: [0.1, 0.3, 0.1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                    />
                </>
            )}

            {/* Volume reaction (Faked implementation via simple scaling for now, ideal would be real waveform) */}
            {isListening && (
                <motion.div
                    className="absolute w-full h-0.5 bg-white/40 blur-sm rounded-full"
                    animate={{ scaleX: 0.5 + (volume || 0), opacity: 0.5 + (volume || 0) }}
                    transition={{ duration: 0.1 }}
                />
            )}

        </div>
    );
}
