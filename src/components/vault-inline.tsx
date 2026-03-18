"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";

export function VaultInline() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [isConnected, setIsConnected] = useState(false);
  const [showInput, setShowInput] = useState(false);

  // Check if a key already exists in the vault on mount
  useEffect(() => {
    fetch("/api/vault/status")
      .then((res) => res.json())
      .then((data) => {
        if (data.connected) setIsConnected(true);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    setStatus("saving");

    try {
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ geminiKey: apiKey }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setStatus("saved");
      setIsConnected(true);
      setApiKey("");
      setShowInput(false);
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" : "bg-zinc-600"}`} />
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400">
            {isConnected ? "Gemini Connected" : "API Key Required"}
          </h3>
        </div>
        <button
          onClick={() => setShowInput(!showInput)}
          className="text-xs text-zinc-500 hover:text-white transition-colors duration-200"
        >
          {showInput ? "Cancel" : isConnected ? "Update Key" : "Connect"}
        </button>
      </div>

      {!showInput && isConnected && (
        <p className="text-xs text-zinc-600">Your Gemini API key is securely stored in the local vault.</p>
      )}

      {!showInput && !isConnected && (
        <p className="text-xs text-zinc-500">Connect your Google AI Studio key to power the orchestration engine.</p>
      )}

      {showInput && (
        <form onSubmit={handleSave} className="space-y-3 mt-2">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIzaSy..."
            required
            autoFocus
            className="flex h-10 w-full rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500/30 transition-all duration-300"
          />
          <button
            type="submit"
            disabled={status === "saving" || !apiKey.trim()}
            className="w-full h-9 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-xs font-semibold text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-40"
          >
            {status === "saving" ? "Encrypting..." : status === "saved" ? "✓ Secured" : status === "error" ? "Error — Retry" : "Save to Vault"}
          </button>
        </form>
      )}
    </GlassCard>
  );
}
