"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";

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
  generatedImages?: string[];
};

type VideoResult = {
  prompt: string;
  videoUrl: string | null;
  status: "idle" | "generating" | "done" | "error" | "skipped";
  error?: string;
};

type Step = "brief" | "strategy" | "assets" | "animate" | "schedule" | "publish";

const STEPS: { key: Step; label: string; num: number }[] = [
  { key: "brief", label: "Brief", num: 1 },
  { key: "strategy", label: "Strategy", num: 2 },
  { key: "assets", label: "Assets", num: 3 },
  { key: "animate", label: "Animate", num: 4 },
  { key: "schedule", label: "Schedule", num: 5 },
  { key: "publish", label: "Ready", num: 6 },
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
                className={`mx-2 h-px w-6 transition-colors duration-500 ${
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
  const [videos, setVideos] = useState<VideoResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const aspectRatio = brief.platform === "linkedin" || brief.platform === "twitter" ? "16:9" : "9:16";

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
      setVideos(data.prompts.map((p: string) => ({ prompt: p, videoUrl: null, status: "idle" })));
      setStep("strategy");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Step 4: Generate video for a single prompt ── */
  const handleAnimatePrompt = async (index: number) => {
    const updated = [...videos];
    updated[index] = { ...updated[index], status: "generating" };
    setVideos(updated);

    try {
      const res = await fetch("/api/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: videos[index].prompt,
          aspectRatio,
          quality: "fast",
        }),
      });

      const data = await res.json();

      if (data.skipStep) {
        updated[index] = { ...updated[index], status: "skipped", error: data.error };
      } else if (data.success) {
        updated[index] = { ...updated[index], status: "done", videoUrl: data.videoUrl };
      } else {
        updated[index] = { ...updated[index], status: "error", error: "Generation failed" };
      }
    } catch {
      updated[index] = { ...updated[index], status: "error", error: "Network error" };
    }

    setVideos([...updated]);
  };

  /* ── Generate ALL videos ── */
  const handleAnimateAll = async () => {
    for (let i = 0; i < videos.length; i++) {
      if (videos[i].status === "idle" || videos[i].status === "error") {
        await handleAnimatePrompt(i);
      }
    }
  };

  /* ── Copy to clipboard ── */
  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const allVideosProcessed = videos.every((v) => v.status === "done" || v.status === "skipped" || v.status === "error");
  const anyVideosGenerated = videos.some((v) => v.status === "done");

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
            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">Brand / Product Name</label>
              <input
                type="text"
                value={brief.brandName}
                onChange={(e) => setBrief({ ...brief, brandName: e.target.value })}
                placeholder="e.g. NeonWear, Brew & Co, AeroFit"
                className="w-full h-11 rounded-lg border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            <div className="grid grid-cols-2 gap-4">
              <GlassCard className="p-5">
                <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-3">Platform</label>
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
                      <span>{p.icon}</span>{p.label}
                    </button>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-5">
                <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-3">Tone</label>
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

            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">Target Audience</label>
              <input
                type="text"
                value={brief.audience}
                onChange={(e) => setBrief({ ...brief, audience: e.target.value })}
                placeholder="e.g. Gen-Z streetwear fans, B2B SaaS decision makers"
                className="w-full h-11 rounded-lg border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            <GlassCard className="p-5">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 block mb-2">Campaign Objective</label>
              <textarea
                value={brief.objective}
                onChange={(e) => setBrief({ ...brief, objective: e.target.value })}
                placeholder="Describe what you want this campaign to achieve..."
                rows={4}
                className="w-full resize-none rounded-lg border border-white/10 bg-black/50 p-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all duration-300"
              />
            </GlassCard>

            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">{error}</div>
            )}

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
              Review the strategy Gemini crafted for <span className="text-indigo-400">{brief.brandName}</span>.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <GlassCard className="p-6 border-indigo-500/20">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400 mb-3">Creative Strategy</h3>
              <p className="text-sm text-zinc-300 leading-relaxed">{strategy.creativeStrategy}</p>
            </GlassCard>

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

            <div className="flex items-center gap-3">
              <button onClick={() => setStep("brief")} className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20">
                ← Edit Brief
              </button>
              <button onClick={() => setStep("assets")} className="flex-1 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(147,51,234,0.3)]">
                Generate Assets →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 3: ASSETS (Automatic Images) ════════════════ */}
      {step === "assets" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Your Branded Assets</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Nano Banana 3.1 Pro has generated these high-fidelity visuals for <span className="text-indigo-400">{brief.brandName}</span>.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-3 gap-4 mb-8">
              {strategy.generatedImages?.map((url, i) => (
                <GlassCard key={i} className="group relative aspect-square overflow-hidden bg-zinc-900 border-white/5">
                  {url ? (
                    <img src={url} alt={`Generated visual ${i+1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-zinc-700 text-xs">Generation Error</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <p className="text-[10px] text-zinc-300 line-clamp-2">{strategy.prompts[i]}</p>
                  </div>
                </GlassCard>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <button onClick={() => setStep("strategy")} className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20">
                ← Back
              </button>
              <div className="flex items-center gap-3 flex-1">
                <button
                  onClick={() => setStep("animate")}
                  className="flex-1 h-12 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(244,63,94,0.3)]"
                >
                  🎬 Animate Every Vision →
                </button>
                <button
                  onClick={() => setStep("schedule")}
                  className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20"
                >
                  Skip to Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 4: ANIMATE (Veo 3.1) ════════════════ */}
      {step === "animate" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Animate with <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-pink-400">Veo 3.1</span></h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Transform each prompt into an 8-second cinematic video clip with native audio. Aspect: <span className="text-rose-400 font-mono">{aspectRatio}</span>
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            {/* Generate All Button */}
            {!allVideosProcessed && (
              <button onClick={handleAnimateAll}
                className="w-full h-14 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(244,63,94,0.3)]">
                🎬 Generate All Videos
              </button>
            )}

            {/* Video Cards */}
            {videos.map((video, i) => (
              <GlassCard key={i} className={`p-5 transition-all duration-500 ${
                video.status === "done" ? "border-emerald-500/20" :
                video.status === "generating" ? "border-rose-500/20" :
                video.status === "skipped" ? "border-amber-500/20" :
                video.status === "error" ? "border-red-500/20" : ""
              }`}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 block mb-1">Video {i + 1}</span>
                    <p className="text-xs text-zinc-400 leading-relaxed">{video.prompt.slice(0, 120)}...</p>
                  </div>
                  <div className="shrink-0">
                    {video.status === "idle" && (
                      <button onClick={() => handleAnimatePrompt(i)}
                        className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 text-[10px] font-semibold text-rose-400 transition-all hover:bg-rose-500/20">
                        Generate
                      </button>
                    )}
                    {video.status === "generating" && (
                      <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-1.5">
                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" />
                        <span className="text-[10px] font-semibold text-rose-400">Processing...</span>
                      </div>
                    )}
                    {video.status === "done" && (
                      <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-[10px] font-semibold text-emerald-400">✓ Ready</span>
                    )}
                    {video.status === "skipped" && (
                      <span className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 text-[10px] font-semibold text-amber-400">Skipped</span>
                    )}
                    {video.status === "error" && (
                      <button onClick={() => handleAnimatePrompt(i)}
                        className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-1.5 text-[10px] font-semibold text-red-400 transition-all hover:bg-red-500/20">
                        Retry
                      </button>
                    )}
                  </div>
                </div>

                {/* Video Player */}
                {video.status === "done" && video.videoUrl && (
                  <div className="mt-3 rounded-lg overflow-hidden border border-white/5">
                    <video src={video.videoUrl} controls className="w-full" />
                  </div>
                )}

                {/* Error/Skip Message */}
                {(video.status === "skipped" || video.status === "error") && video.error && (
                  <p className="mt-2 text-[10px] text-zinc-600">{video.error}</p>
                )}
              </GlassCard>
            ))}

            {/* Navigation */}
            <div className="flex items-center gap-3">
              <button onClick={() => setStep("assets")} className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20">
                ← Back
              </button>
              <button onClick={() => setStep("schedule")}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]">
                Finalize & Schedule →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 5: SCHEDULE ════════════════ */}
      {step === "schedule" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Campaign Calendar</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Choose when your campaign goes live. Nano Banana will auto-sync to your account.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassCard className="p-6">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Select Date</h3>
                <div className="flex flex-col items-center justify-center p-4 border border-white/5 bg-white/[0.02] rounded-xl h-[280px]">
                  <span className="text-[10px] text-zinc-600 uppercase mb-4">March 2026</span>
                  <div className="grid grid-cols-7 gap-2 w-full text-center">
                    {["S","M","T","W","T","F","S"].map(d => <div key={d} className="text-[10px] text-indigo-400 font-bold">{d}</div>)}
                    {Array.from({length: 31}).map((_, i) => (
                      <button key={i} className={`h-8 w-8 flex items-center justify-center text-xs rounded-lg transition-colors ${i+1 === 18 ? "bg-indigo-500 text-white shadow-lg" : "hover:bg-white/10 text-zinc-400"}`}>
                        {i+1}
                      </button>
                    ))}
                  </div>
                </div>
              </GlassCard>

              <div className="space-y-4">
                <GlassCard className="p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Social Sync</h3>
                  <div className="space-y-3">
                    {PLATFORMS.map(p => (
                      <div key={p.value} className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-black/40">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{p.icon}</span>
                          <span className="text-xs text-zinc-300">{p.label}</span>
                        </div>
                        {brief.platform === p.value ? (
                          <span className="text-[10px] font-bold text-emerald-400">● Connected</span>
                        ) : (
                          <button className="text-[10px] font-bold text-zinc-600 hover:text-zinc-400 transition-colors">Connect</button>
                        )}
                      </div>
                    ))}
                  </div>
                </GlassCard>
                
                <GlassCard className="p-6 border-indigo-500/20">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">Auto-Post Engine</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed italic">"G-Pilot will automatically distribute 3 images and 3 video clips over 24 hours starting March 18th."</p>
                </GlassCard>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => setStep("animate")} className="h-12 rounded-xl border border-white/10 bg-white/[0.02] px-6 text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20">
                ← Back
              </button>
              <button onClick={() => setStep("publish")}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]">
                Deploy Campaign 🚀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 6: PUBLISH (Final Status) ════════════════ */}
      {step === "publish" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light text-white">Campaign Deployed</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Your <span className="text-emerald-400">{brief.brandName}</span> campaign is now scheduled and pending auto-publication.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <GlassCard className="p-4 border-emerald-500/20 text-center">
                <div className="text-xs font-bold text-zinc-500 uppercase mb-1">Status</div>
                <div className="text-emerald-400 font-bold">Scheduled</div>
              </GlassCard>
              <GlassCard className="p-4 border-indigo-500/20 text-center">
                <div className="text-xs font-bold text-zinc-500 uppercase mb-1">Queue</div>
                <div className="text-indigo-400 font-bold">6 Assets</div>
              </GlassCard>
              <GlassCard className="p-4 border-rose-500/20 text-center">
                <div className="text-xs font-bold text-zinc-500 uppercase mb-1">Next Post</div>
                <div className="text-rose-400 font-bold">2h 15m</div>
              </GlassCard>
            </div>

            <GlassCard className="p-6">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Active Strategy Summary</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-zinc-900">
                    {strategy.generatedImages?.[0] && <img src={strategy.generatedImages[0]} className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white mb-1">{brief.brandName} Spring Collection</h4>
                    <p className="text-xs text-zinc-500 line-clamp-2">{strategy.creativeStrategy}</p>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-zinc-900/50 border border-white/5">
                  <p className="text-xs text-zinc-400 whitespace-pre-wrap">{strategy.socialCopy.slice(0, 150)}...</p>
                </div>
              </div>
            </GlassCard>

            <button onClick={() => {
              setStep("brief");
              setStrategy(null);
              setVideos([]);
              setBrief({ brandName: "", audience: "", platform: "instagram", tone: "bold", objective: "" });
            }} className="w-full h-14 rounded-xl border border-white/10 bg-white/[0.02] text-sm font-medium text-zinc-400 transition-all hover:text-white hover:border-white/20">
              Create Another Campaign
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
