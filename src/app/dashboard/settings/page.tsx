"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { useState } from "react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    
    try {
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ geminiKey: apiKey }),
      });
      
      if (!res.ok) throw new Error("Failed to save");
      
      setStatus("success");
      setApiKey("");
      
      setTimeout(() => setStatus("idle"), 3000);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-8 pt-24">
      <div className="space-y-2 mb-10">
        <h1 className="text-4xl font-light tracking-tight text-white">The Vault</h1>
        <p className="text-zinc-400 text-lg">Secure credentials management for your autonomous agents.</p>
      </div>

      <GlassCard className="max-w-2xl">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-medium text-white mb-1">Gemini API Key</h2>
            <p className="text-sm text-zinc-400">Required to power the orchestration engine and generate Pomelli prompts.</p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="apiKey" className="text-sm font-medium text-zinc-300">
                Google AI Studio Key
              </label>
              <input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                required
                className="flex h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
              />
            </div>
            
            <button
              type="submit"
              disabled={status === "saving" || !apiKey}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-8 text-sm font-medium text-black transition-colors hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 disabled:pointer-events-none"
            >
              {status === "saving" ? "Encrypting & Saving..." : 
               status === "success" ? "Saved Securely" : 
               status === "error" ? "Error Saving" : 
               "Save to Vault"}
            </button>
          </form>
        </div>
      </GlassCard>
    </div>
  );
}
