"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";

type GeneratedPayload = {
  creativeStrategy: string;
  prompts: string[];
  socialCopy: string;
} | null;

export function CampaignGenerator() {
  const [objective, setObjective] = useState("");
  const [status, setStatus] = useState<"idle" | "orchestrating" | "success" | "error">("idle");
  const [result, setResult] = useState<GeneratedPayload>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim()) return;
    
    setStatus("orchestrating");
    setResult(null);
    
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objective }),
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Orchestration failed");
      }
      
      const data = await res.json();
      setResult(data);
      setStatus("success");
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-8">
        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="objective" className="text-sm font-medium text-white flex items-center gap-2">
              <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Campaign Objective
            </label>
            <textarea
              id="objective"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g. Generate 3 Instagram posts promoting our new 'Cyberpunk Spring' clothing line. Focus on neon colors, urban settings, and a futuristic vibe."
              disabled={status === "orchestrating"}
              className="min-h-[140px] w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 text-base text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500/30 transition-all duration-300"
            />
          </div>

          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-600">
              Powered by Gemini 3 Flash · Google Pomelli
            </p>
            <button
              type="submit"
              disabled={status === "orchestrating" || !objective.trim()}
              className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-8 font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] disabled:pointer-events-none disabled:opacity-40"
            >
              {status === "orchestrating" ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Orchestrating...</span>
                </div>
              ) : status === "success" ? (
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Assets Ready</span>
                </div>
              ) : status === "error" ? (
                "Execution Error — Retry"
              ) : (
                "Initialize Campaign"
              )}
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Live Result Display */}
      {result && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <GlassCard className="p-6 border-indigo-500/20">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400 mb-3">Creative Strategy</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{result.creativeStrategy}</p>
          </GlassCard>

          <GlassCard className="p-6 border-purple-500/20">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-400 mb-3">Generated Prompts</h3>
            <div className="space-y-3">
              {result.prompts.map((prompt, i) => (
                <div key={i} className="rounded-lg border border-white/5 bg-black/30 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 block mb-1">Prompt {i + 1}</span>
                  <p className="text-sm text-zinc-300">{prompt}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6 border-emerald-500/20">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400 mb-3">Social Copy</h3>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{result.socialCopy}</p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
