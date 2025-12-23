import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";

export function Orb() {
    const { isListening, isProcessing, isSpeaking } = useAppStore();

    const getOrbState = () => {
        if (isSpeaking) return "speaking";
        if (isProcessing) return "processing";
        if (isListening) return "listening";
        return "idle";
    };

    const variants = {
        idle: {
            scale: 1,
            boxShadow: "0 0 60px 10px #9a8c98, inset 0 0 20px #9a8c98",
            background: "linear-gradient(135deg, #f2e9e4 0%, #c9ada7 100%)",
        },
        listening: {
            scale: 1.1,
            boxShadow: "0 0 70px 15px #fca311, inset 0 0 30px #fca311",
            background: "linear-gradient(135deg, #fca311 0%, #e85d04 100%)",
        },
        processing: {
            scale: 0.9,
            boxShadow: "0 0 40px 5px #4a4e69, inset 0 0 10px #4a4e69",
            background: "linear-gradient(135deg, #4a4e69 0%, #22223b 100%)",
            rotate: 360,
        },
        speaking: {
            scale: [1, 1.2, 1],
            boxShadow: "0 0 80px 20px #996cc3, inset 0 0 40px #996cc3",
            background: "linear-gradient(135deg, #e0aaff 0%, #7b2cbf 100%)",
            transition: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
            },
        },
    };

    return (
        <div className="relative flex items-center justify-center">
            <motion.div
                className="w-48 h-48 rounded-full cursor-pointer relative z-10"
                variants={variants as any} // Typescript quirk with custom variants
                animate={getOrbState()}
                transition={{
                    type: "spring",
                    stiffness: 50,
                    damping: 15,
                    mass: 1, // Lighter mass for responsiveness
                }}
            >
                {/* Inner pulse */}
                <motion.div
                    className="absolute inset-0 rounded-full opacity-50 mix-blend-overlay"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
            </motion.div>

            {/* Background Glow */}
            <motion.div
                className="absolute inset-0 blur-3xl opacity-30 z-0"
                animate={getOrbState()}
                variants={{
                    idle: { background: "#c9ada7" },
                    listening: { background: "#fca311" },
                    processing: { background: "#4a4e69" },
                    speaking: { background: "#996cc3" }
                }}
            />
        </div>
    );
}
