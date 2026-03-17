"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";

export function CampaignGenerator() {
  const [objective, setObjective] = useState("");
  const [status, setStatus] = useState<"idle" | "orchestrating" | "success" | "error">("idle");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim()) return;
    
    setStatus("orchestrating");
    
    try {
      // We will link this up to the Gemini generate route shortly
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objective }),
      });
      
      if (!res.ok) throw new Error("Orchestration failed");
      
      const data = await res.json();
      console.log("Generated:", data);
      
      setStatus("success");
      setTimeout(() => setStatus("idle"), 5000);
      setObjective("");
    } catch (err) {
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <GlassCard className="p-8">
      <form onSubmit={handleGenerate} className="space-y-6">
        <div className="space-y-3">
          <label htmlFor="objective" className="text-sm font-medium text-white">
            Campaign Objective
          </label>
          <textarea
            id="objective"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="e.g. Generate 3 Instagram posts promoting our new 'Cyberpunk Spring' clothing line. Focus on neon colors, urban settings, and a futuristic vibe."
            disabled={status === "orchestrating"}
            className="min-h-[160px] w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 text-base text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
          />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            Automated via Google Cloud Run & Pomelli
          </p>
          <button
            type="submit"
            disabled={status === "orchestrating" || !objective.trim()}
            className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-xl bg-white px-8 font-medium text-black transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:pointer-events-none disabled:opacity-50"
          >
            {status === "orchestrating" ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                <span>Orchestrating...</span>
              </div>
            ) : status === "success" ? (
              "Assets Ready"
            ) : status === "error" ? (
              "Execution Error"
            ) : (
              "Initialize Campaign"
            )}
          </button>
        </div>
      </form>
    </GlassCard>
  );
}
