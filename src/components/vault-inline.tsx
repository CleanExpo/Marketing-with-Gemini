"use client";

import { useState, useEffect } from "react";

export function VaultInline() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [isConnected, setIsConnected] = useState(false);
  const [showInput, setShowInput] = useState(false);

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
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2000);
    }
  };

  return (
    <div className="relative">
      {!showInput ? (
        <button
          onClick={() => setShowInput(true)}
          className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-1.5 text-xs transition-all hover:border-white/10"
        >
          <div className={`h-1.5 w-1.5 rounded-full ${isConnected ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" : "bg-zinc-600"}`} />
          <span className={isConnected ? "text-emerald-400" : "text-zinc-500"}>
            {isConnected ? "Connected" : "Connect API Key"}
          </span>
        </button>
      ) : (
        <form onSubmit={handleSave} className="flex items-center gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste API Key..."
            autoFocus
            className="h-8 w-40 rounded-lg border border-white/10 bg-black/80 px-3 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all"
          />
          <button
            type="submit"
            disabled={status === "saving" || !apiKey.trim()}
            className="h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 px-3 text-xs font-medium text-indigo-300 transition-all hover:bg-indigo-500/30 disabled:opacity-40"
          >
            {status === "saving" ? "..." : status === "saved" ? "✓" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => { setShowInput(false); setApiKey(""); }}
            className="h-8 rounded-lg border border-white/5 px-2 text-xs text-zinc-500 hover:text-white transition-colors"
          >
            ✕
          </button>
        </form>
      )}
    </div>
  );
}
