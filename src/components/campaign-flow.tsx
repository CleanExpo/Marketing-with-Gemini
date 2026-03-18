"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { VaultInline } from "@/components/vault-inline";

/* ─── Types ─── */
type Brief = {
  brandName: string;
  audience: string;
  platform: "instagram" | "tiktok" | "linkedin" | "twitter";
  tone: "professional" | "playful" | "bold" | "luxurious" | "minimal";
  objective: string;
};

type Strategy = {
  creativeStrategy: string;
  prompts: string[];
  socialCopy: string;
};

type Step = "brief" | "strategy" | "generate" | "publish";

const STEPS: { key: Step; label: string; num: number }[] = [
  { key: "brief", label: "Brief", num: 1 },
  { key: "strategy", label: "Strategy", num: 2 },
  { key: "generate", label: "Generate", num: 3 },
  { key: "publish", label: "Publish", num: 4 },
];

const PLATFORMS = [
  { value: "instagram", label: "Instagram", icon: "📸" },
  { value: "tiktok", label: "TikTok", icon: "🎵" },
  { value: "linkedin", label: "LinkedIn", icon: "💼" },
  { value: "twitter", label: "X / Twitter", icon: "𝕏" },
];

const TONES = [
  { value: "professional", label: "Professional" },
  { value: "playful", label: "Playful" },
  { value: "bold", label: "Bold & Edgy" },
  { value: "luxurious", label: "Luxurious" },
  { value: "minimal", label: "Minimal" },
];

/* ─── Step Indicator ─── */
function StepIndicator({ current }: { current: Step }) {
  const currentIdx = STEPS.findIndex((s) => s.key === current);
  return (
    <div className="flex items-center justify-center gap-1 mb-10">
      {STEPS.map((step, i) => {
        const isActive = i === currentIdx;
        const isComplete = i < currentIdx;
        return (
          <div key={step.key} className="flex items-center gap-1">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-500 ${
                  isComplete
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : isActive
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                    : "bg-white/5 text-zinc-600 border border-white/5"
                }`}
              >
                {isComplete ? "✓" : step.num}
              </div>
              <span
                className={`text-xs font-semibold uppercase tracking-widest transition-colors duration-300 ${
                  isComplete ? "text-emerald-400" : isActive ? "text-indigo-300" : "text-zinc-600"
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`mx-3 h-px w-8 transition-colors duration-500 ${
                  i < currentIdx ? "bg-emerald-500/40" : "bg-white/5"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Main Component ─── */
export function CampaignFlow() {
  const [step, setStep] = useState<Step>("brief");
  const [brief, setBrief] = useState<Brief>({
    brandName: "",
    audience: "",
    platform: "instagram",
    tone: "bold",
    objective: "",
  });
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  /* ── Step 1→2: Submit Brief to Gemini ── */
  const handleGenerateStrategy = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Generation failed");
      }
      const data = await res.json();
      setStrategy(data);
      setStep("strategy");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Copy to clipboard ── */
  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <StepIndicator current={step} />

      {/* ════════════════ STEP 1: BRIEF ════════════════ */}
      {step === "brief" && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Tell us about your campaign</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              The more detail you provide, the sharper the AI strategy. Think of this as briefing a creative director.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            {/* Brand Name */}
            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">
                Brand / Product Name
              </label>
              <input
                type="text"
                value={brief.brandName}
                onChange={(e) => setBrief({ ...brief, brandName: e.target.value })}
                placeholder="e.g. NeonWear, Brew & Co, AeroFit"
                className="w-full h-11 rounded-lg border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            {/* Platform + Tone */}
            <div className="grid grid-cols-2 gap-4">
              <GlassCard className="p-5">
                <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-3">
                  Platform
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setBrief({ ...brief, platform: p.value as Brief["platform"] })}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-all duration-200 ${
                        brief.platform === p.value
                          ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                          : "border-white/5 bg-white/[0.02] text-zinc-500 hover:border-white/10 hover:text-zinc-300"
                      }`}
                    >
                      <span>{p.icon}</span>
                      {p.label}
                    </button>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-5">
                <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-3">
                  Tone
                </label>
                <div className="flex flex-wrap gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setBrief({ ...brief, tone: t.value as Brief["tone"] })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                        brief.tone === t.value
                          ? "border-purple-500/40 bg-purple-500/10 text-purple-300"
                          : "border-white/5 bg-white/[0.02] text-zinc-500 hover:border-white/10 hover:text-zinc-300"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Audience */}
            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">
                Target Audience
              </label>
              <input
                type="text"
                value={brief.audience}
                onChange={(e) => setBrief({ ...brief, audience: e.target.value })}
                placeholder="e.g. Gen-Z streetwear fans, B2B SaaS decision makers, fitness enthusiasts 25-40"
                className="w-full h-11 rounded-lg border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            {/* Objective */}
            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">
                Campaign Objective
              </label>
              <textarea
                value={brief.objective}
                onChange={(e) => setBrief({ ...brief, objective: e.target.value })}
                placeholder="Describe what you want this campaign to achieve. e.g. Launch our new Cyberpunk Spring collection with 3 Instagram carousel posts. Focus on neon-lit urban settings, futuristic models, and high energy copy."
                rows={4}
                className="w-full resize-none rounded-lg border border-white/10 bg-black/50 p-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              onClick={handleGenerateStrategy}
              disabled={isLoading || !brief.brandName.trim() || !brief.objective.trim()}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(99,102,241,0.3)] disabled:opacity-40 disabled:pointer-events-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Gemini 3 Flash is orchestrating...
                </span>
              ) : (
                "Generate Strategy →"
              )}
            </button>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 2: STRATEGY ════════════════ */}
      {step === "strategy" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Your AI Creative Strategy</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Review the strategy Gemini crafted for <span className="text-indigo-400">{brief.brandName}</span>. Edit anything, then proceed to generate assets.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            {/* Creative Strategy */}
            <GlassCard className="p-6 border-indigo-500/20">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400 mb-3">Creative Strategy</h3>
              <p className="text-sm text-zinc-300 leading-relaxed">{strategy.creativeStrategy}</p>
            </GlassCard>

            {/* Image Prompts */}
            <GlassCard className="p-6 border-purple-500/20">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-400 mb-3">Pomelli Image Prompts</h3>
              <div className="space-y-3">
                {strategy.prompts.map((prompt, i) => (
                  <div key={i} className="group relative rounded-lg border border-white/5 bg-black/30 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 block mb-1.5">Prompt {i + 1}</span>
                        <p className="text-sm text-zinc-300 leading-relaxed">{prompt}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(prompt, `prompt-${i}`)}
                        className="shrink-0 rounded-md border border-white/5 bg-white/[0.02] px-2 py-1 text-[10px] text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-white"
                      >
                        {copied === `prompt-${i}` ? "✓" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Social Copy */}
            <GlassCard className="p-6 border-emerald-500/20">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400 mb-3">Social Copy</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{strategy.socialCopy}</p>
                </div>
                <button
                  onClick={() => copyToClipboard(strategy.socialCopy, "social")}
                  className="shrink-0 rounded-md border border-white/5 bg-white/[0.02] px-2 py-1.5 text-[10px] text-zinc-500 transition-colors hover:text-white"
                >
                  {copied === "social" ? "✓ Copied" : "Copy"}
                </button>
              </div>
            </GlassCard>

            {/* Navigation */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setStep("brief")}
                className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20"
              >
                ← Edit Brief
              </button>
              <button
                onClick={() => setStep("generate")}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(147,51,234,0.3)]"
              >
                Send to Pomelli →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 3: GENERATE ════════════════ */}
      {step === "generate" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Generate Assets</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Your prompts are ready. Open Pomelli to generate your visual assets using the prompts above.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <GlassCard className="p-8 border-amber-500/20 text-center space-y-6">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-3xl">🎨</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-medium text-white">Ready for Pomelli</h3>
                <p className="text-sm text-zinc-500 max-w-sm mx-auto">
                  Click below to open Google Pomelli. Paste each prompt to generate your branded visuals.
                </p>
              </div>
              <a
                href="https://labs.google.com/pomelli"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]"
              >
                Open Pomelli Labs ↗
              </a>
            </GlassCard>

            {/* Quick-Copy Prompts */}
            <GlassCard className="p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 mb-3">Quick Copy Prompts</h3>
              <div className="space-y-2">
                {strategy.prompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => copyToClipboard(prompt, `gen-prompt-${i}`)}
                    className="w-full flex items-center justify-between rounded-lg border border-white/5 bg-black/30 px-4 py-3 text-left transition-all hover:border-white/10"
                  >
                    <span className="text-xs text-zinc-400 truncate pr-4">{prompt.slice(0, 80)}...</span>
                    <span className="shrink-0 text-[10px] text-zinc-600">
                      {copied === `gen-prompt-${i}` ? "✓ Copied!" : "Click to copy"}
                    </span>
                  </button>
                ))}
              </div>
            </GlassCard>

            {/* Navigation */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setStep("strategy")}
                className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep("publish")}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]"
              >
                Finalize & Publish →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 4: PUBLISH ════════════════ */}
      {step === "publish" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Campaign Ready</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Your <span className="text-emerald-400">{brief.brandName}</span> campaign is ready to deploy. Copy your captions and publish.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            {/* Campaign Summary */}
            <GlassCard className="p-6 border-emerald-500/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <span className="text-emerald-400 text-lg">✓</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-white">{brief.brandName}</h3>
                  <p className="text-xs text-zinc-500">{brief.platform} · {brief.tone} tone · {brief.audience}</p>
                </div>
              </div>
              <div className="border-t border-white/5 pt-4 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Strategy</span>
                  <p className="text-sm text-zinc-400 mt-1">{strategy.creativeStrategy}</p>
                </div>
              </div>
            </GlassCard>

            {/* Ready-to-Post Copy */}
            <GlassCard className="p-6 border-indigo-500/20">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">Ready-to-Post Copy</h3>
                <button
                  onClick={() => copyToClipboard(strategy.socialCopy, "publish-copy")}
                  className="rounded-md bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 text-[10px] font-semibold text-indigo-400 transition-all hover:bg-indigo-500/20"
                >
                  {copied === "publish-copy" ? "✓ Copied!" : "Copy Caption"}
                </button>
              </div>
              <div className="rounded-lg border border-white/5 bg-black/30 p-4">
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{strategy.socialCopy}</p>
              </div>
            </GlassCard>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setStep("brief");
                  setStrategy(null);
                  setBrief({ brandName: "", audience: "", platform: "instagram", tone: "bold", objective: "" });
                }}
                className="flex-1 h-12 rounded-xl border border-white/10 bg-white/[0.02] text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20"
              >
                + New Campaign
              </button>
              <button
                onClick={() => setStep("generate")}
                className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20"
              >
                ← Back to Generate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
