import { Horizon } from "@/components/Horizon";
import { useElsa } from "@/hooks/useElsa";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { AlignLeft, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import "@fontsource/playfair-display";
import "@fontsource/inter";

function App() {
  const { isRecording, volume, toggleListening } = useElsa();
  const { isProcessing, isSpeaking, transcript, messages } = useAppStore();
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-void-mid text-void-light flex flex-col items-center justify-center font-serif selection:bg-void-titanium/30">

      {/* Interaction Area */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl px-8 space-y-16">

        {/* Status / Title - Minimalist */}
        <div className="h-20 flex items-center justify-center text-center">
          <AnimatePresence mode="wait">
            {isProcessing ? (
              <motion.h1
                key="processing"
                initial={{ opacity: 0, filter: "blur(10px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(10px)" }}
                className="text-4xl md:text-5xl font-serif text-void-titanium tracking-wide"
              >
                Thinking...
              </motion.h1>
            ) : isSpeaking ? (
              <motion.h1
                key="speaking"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-4xl md:text-5xl font-serif text-white tracking-widest"
              >
                ELSA
              </motion.h1>
            ) : isRecording ? (
              <motion.h1
                key="listening"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="text-4xl md:text-5xl font-serif text-void-light tracking-wide"
              >
                Listening
              </motion.h1>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <motion.h1
                  key="idle"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="text-4xl md:text-5xl font-serif text-white tracking-widest"
                >
                  Elsa
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }} animate={{ opacity: 0.6 }}
                  className="text-sm font-sans text-void-titanium tracking-wide"
                >
                  Your AI Therapist
                </motion.p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* The Horizon Visualizer with clearer Call to Action */}
        <div className="relative group w-full flex justify-center py-12">
          <div
            onClick={toggleListening}
            className="cursor-pointer w-full flex justify-center hover:opacity-90 transition-all duration-500"
          >
            <Horizon volume={volume} />
          </div>

          {/* Call To Action Hints */}
          {!isRecording && !isProcessing && !isSpeaking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none"
            >
              <p className="text-sm font-sans tracking-widest text-void-titanium uppercase mb-2">
                Tap the line to begin
              </p>
            </motion.div>
          )}
        </div>

        {/* Subtitles / Live Transcript - Fading in/out */}
        <div className="h-24 text-center max-w-xl mx-auto">
          <AnimatePresence>
            {transcript && !isProcessing && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg font-sans font-light text-void-titanium leading-relaxed"
              >
                "{transcript}"
              </motion.p>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Footer Controls - Extremely Minimal */}
      <div className="absolute bottom-12 z-20">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-void-dust hover:text-void-light hover:bg-void-dark/50 transition-all"
          onClick={() => setShowHistory(prev => !prev)}
        >
          {showHistory ? <X className="h-6 w-6" /> : <AlignLeft className="h-6 w-6" />}
        </Button>
      </div>

      {/* Conversation History - Overlay */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed inset-y-0 right-0 z-30 w-full md:w-[480px] bg-void-dark/95 backdrop-blur-3xl border-l border-void-dust/10 shadow-2xl p-8 flex flex-col"
          >
            <div className="flex justify-between items-center mb-12">
              <h3 className="text-xl font-serif text-void-light tracking-wider">Session Log</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)} className="text-void-dust hover:text-white">
                <X className="h-6 w-6" />
              </Button>
            </div>

            <ScrollArea className="flex-1 -mr-4 pr-4">
              <div className="space-y-8 pb-12">
                {messages.length === 0 && <p className="text-void-dust italic text-center mt-20">Silence...</p>}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] text-base leading-7 font-sans ${m.role === 'user'
                      ? 'text-void-light text-right'
                      : 'text-void-titanium text-left'
                      }`}>
                      <span className="block text-xs uppercase tracking-widest text-void-dust mb-2">
                        {m.role === 'user' ? 'You' : 'Elsa'}
                      </span>
                      {m.content}
                    </div>
                  </div>
                ))}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
