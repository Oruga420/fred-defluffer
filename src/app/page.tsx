"use client";

import { motion } from "framer-motion";
import { Scissors, ArrowRight, Loader2, Sparkles, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { RichInput } from "@/components/RichInput";
import { ResultViewer } from "@/components/ResultViewer";

export default function Home() {
  const [content, setContent] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ final: string; changes: { type: "addition" | "deletion"; value: string }[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = async () => {
    if (!content.trim()) return;

    setIsProcessing(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch('/api/defluffer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process");

      setResult({ final: data.final, changes: data.changes });
    } catch (e) {
      const errorStr = e instanceof Error ? e.message : "An error occurred";
      console.error(e);
      setError(errorStr);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto flex flex-col gap-6"
      >
        {/* Header */}
        <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/50 shadow-sm text-center">
          <div className="w-16 h-16 bg-[#4a7c59]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Scissors className="w-8 h-8 text-[#4a7c59]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1a1a1a] mb-2">
            Fred: <span className="gradient-text">The De-fluffer</span>
          </h1>
          <p className="text-[#2f4f35] font-serif italic max-w-xl mx-auto">
            Removes unnecessary words, redundant phrasing, and filler. Validates against the centralized banned words list.
          </p>
        </div>

        {/* Input Area */}
        <div className="card-zen overflow-hidden">
          <div className="px-6 py-4 border-b border-[#4a7c59]/5 bg-gradient-to-r from-[#4a7c59]/5 to-transparent flex justify-between items-center">
            <h3 className="font-bold text-[#4a7c59]">Input Content</h3>
          </div>
          <div className="p-6">
            <div className="input-zen !p-0 overflow-hidden min-h-[300px] focus-within:border-[#4a7c59] focus-within:shadow-[0_0_0_3px_rgba(74,124,89,0.12)]">
              <RichInput
                value={content}
                onChange={setContent}
                placeholder="Paste your blog content here..."
                className="p-4 min-h-[300px] text-base leading-relaxed"
              />
            </div>

            <button
              onClick={handleProcess}
              disabled={isProcessing || !content.trim()}
              className="btn-zen btn-primary w-full mt-6 text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  De-fluffing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Clean up Text
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm flex gap-3 items-start">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Error:</strong> {error}
            </div>
          </motion.div>
        )}

        {/* Result Area */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-zen p-6"
          >
            <ResultViewer id="defluffer-result" status="success" final={result.final} changes={result.changes} />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
