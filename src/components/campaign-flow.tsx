"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { useTheme } from "@/components/theme-provider";
import {
  IconCamera, IconMusic, IconBriefcase, IconTwitterX, IconBanana, IconFacebook,
  IconCheck, IconThumbUp, IconThumbDown, IconRefresh, IconFilm,
  IconUpload, IconToggleOn, IconToggleOff, IconRocket
} from "@/components/icons";

/* ─── Types ─── */
type Brief = {
  brandName: string;
  audience: string;
  platform: "instagram" | "tiktok" | "linkedin" | "twitter" | "facebook";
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
  feedback?: { rating: "approve" | "reject" | null; note: string };
};

type ImageFeedback = { rating: "approve" | "reject" | null; note: string };

type Step = "brief" | "strategy" | "assets" | "animate" | "schedule" | "publish";

const STEPS: { key: Step; label: string; num: number }[] = [
  { key: "brief", label: "Brief", num: 1 },
  { key: "strategy", label: "Strategy", num: 2 },
  { key: "assets", label: "Assets", num: 3 },
  { key: "animate", label: "Animate", num: 4 },
  { key: "schedule", label: "Schedule", num: 5 },
  { key: "publish", label: "Ready", num: 6 },
];

const PLATFORMS: { value: string; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { value: "instagram", label: "Instagram", Icon: IconCamera },
  { value: "tiktok", label: "TikTok", Icon: IconMusic },
  { value: "linkedin", label: "LinkedIn", Icon: IconBriefcase },
  { value: "twitter", label: "X / Twitter", Icon: IconTwitterX },
  { value: "facebook", label: "Facebook", Icon: IconFacebook },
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
                {isComplete ? <IconCheck size={12} /> : step.num}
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
  const [angles, setAngles] = useState<{ id: string; title: string; description: string; icon: string }[] | null>(null);
  const [selectedAngleId, setSelectedAngleId] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [connectedPlatforms, setConnectedPlatforms] = useState<Set<string>>(new Set());
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [imageFeedback, setImageFeedback] = useState<Record<number, ImageFeedback>>({});
  const [enabledSections, setEnabledSections] = useState<Record<string, boolean>>({
    strategy: true, assets: true, animate: true, schedule: true,
  });
  const { theme, setBrandColor } = useTheme();

  /* ── Platform Aspect Ratios ── */
  const ASPECT_MAP: Record<string, string> = {
    instagram: "1:1",
    tiktok: "9:16",
    linkedin: "16:9",
    twitter: "16:9",
    facebook: "1:1",
  };
  const aspectRatio = ASPECT_MAP[brief.platform] || "1:1";

  /* Veo 3.1 only supports 16:9 and 9:16 — map 1:1 platforms to 9:16 for video */
  const VIDEO_ASPECT_MAP: Record<string, string> = {
    instagram: "9:16",
    tiktok: "9:16",
    linkedin: "16:9",
    twitter: "16:9",
    facebook: "9:16",
  };
  const videoAspectRatio = VIDEO_ASPECT_MAP[brief.platform] || "9:16";

  /* ── Section Toggle Helper ── */
  const getNextStep = (from: Step): Step => {
    const order: Step[] = ["brief", "strategy", "assets", "animate", "schedule", "publish"];
    const idx = order.indexOf(from);
    for (let i = idx + 1; i < order.length; i++) {
      if (order[i] === "brief" || order[i] === "publish" || enabledSections[order[i]]) return order[i];
    }
    return "publish";
  };
  const getPrevStep = (from: Step): Step => {
    const order: Step[] = ["brief", "strategy", "assets", "animate", "schedule", "publish"];
    const idx = order.indexOf(from);
    for (let i = idx - 1; i >= 0; i--) {
      if (order[i] === "brief" || order[i] === "publish" || enabledSections[order[i]]) return order[i];
    }
    return "brief";
  };

  /* ── Logo Upload Handler ── */
  const handleLogoUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("logo", file);
    try {
      const res = await fetch("/api/logo-upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        setLogoUrl(data.logoUrl);
        if (data.brandColor) setBrandColor(data.brandColor);
      }
    } catch (err) {
      console.error("Logo upload failed", err);
    }
  };

  /* ── 5.1: SOVEREIGN SIMPLICITY — ONE-CLICK BRIEF ── */
  const [simpleInput, setSimpleInput] = useState("");
  const [clarifyQuestion, setClarifyQuestion] = useState<string | null>(null);
  const [clarifyAnswer, setClarifyAnswer] = useState("");

  const handleGenerateStrategy = async (clarifyText?: string, angleId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const payload: any = { simpleDescription: simpleInput, aspectRatio };
      if (clarifyText) payload.simpleDescription += `. Clarification: ${clarifyText}`;
      if (angleId) payload.selectedAngle = angleId;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      
      if (data.needsClarification) {
        setClarifyQuestion(data.question);
        setIsLoading(false);
        return;
      }

      if (data.needsAngleSelection) {
        setAngles(data.angles);
        setIsLoading(false);
        return;
      }

      if (data.extractedBrief) {
        setBrief(prev => ({ ...prev, ...data.extractedBrief }));
      }
      setStrategy(data);
      setAngles(null);
      setClarifyQuestion(null);
      setVideos((data.prompts || []).map((p: string) => ({ prompt: p, videoUrl: null, status: "idle" })));
      setStep("strategy");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Step 4: Generate video for a single prompt ── */
  const handleAnimatePrompt = async (index: number) => {
    // Mark as generating using functional update (avoids stale closure)
    setVideos(prev => prev.map((v, i) => i === index ? { ...v, status: "generating" } : v));

    try {
      const res = await fetch("/api/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: videos[index].prompt,
          aspectRatio: videoAspectRatio,
          quality: "fast",
          brandName: brief.brandName,
        }),
      });

      const data = await res.json();

      if (data.skipStep) {
        setVideos(prev => prev.map((v, i) => i === index ? { ...v, status: "skipped", error: data.error } : v));
      } else if (data.success) {
        setVideos(prev => prev.map((v, i) => i === index ? { ...v, status: "done", videoUrl: data.videoUrl } : v));
      } else {
        setVideos(prev => prev.map((v, i) => i === index ? { ...v, status: "error", error: data.error || "Generation failed" } : v));
      }
    } catch {
      setVideos(prev => prev.map((v, i) => i === index ? { ...v, status: "error", error: "Network error" } : v));
    }
  };

  /* ── Generate ALL videos (sequential, state-safe) ── */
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

      {/* Section Toggles */}
      <div className="flex items-center justify-center gap-3 mb-6">
        {(["strategy", "assets", "animate", "schedule"] as const).map((key) => (
          <button
            key={key}
            onClick={() => setEnabledSections((s) => ({ ...s, [key]: !s[key] }))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
            style={{
              background: enabledSections[key] ? "var(--accent-muted)" : "var(--bg-card)",
              color: enabledSections[key] ? "var(--accent)" : "var(--text-muted)",
              border: `1px solid ${enabledSections[key] ? "var(--accent)" : "var(--border)"}`,
            }}
          >
            {enabledSections[key] ? <IconToggleOn size={14} /> : <IconToggleOff size={14} />}
            {key}
          </button>
        ))}
      </div>

      {/* ════════════════ STEP 1: BRIEF (Sovereign Simplicity) ════════════════ */}
      {step === "brief" && (
        <div className="animate-fadeIn space-y-8">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-4xl font-extralight tracking-tight" style={{ color: "var(--text)" }}>Nano Banana <span className="text-amber-500">4.0</span></h2>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">
              Describe your product or paste a URL. The AI takes over, asking only what it needs.
            </p>
          </div>

          <div className="max-w-xl mx-auto space-y-6">
            {isLoading && (
              <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm" style={{ background: "var(--backdrop)" }}>
                <div className="flex flex-col items-center gap-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                  <p className="text-sm animate-pulse" style={{ color: "var(--text-secondary)" }}>Nano Banana is orchestrating...</p>
                </div>
              </div>
            )}

            {!clarifyQuestion && !angles ? (
              <>
              <GlassCard className="p-8 border-white/5 relative group">
                <div className="absolute -top-3 -left-3 h-8 w-8 rounded-lg border flex items-center justify-center shadow-2xl" style={{ background: "var(--bg)", borderColor: "var(--border)" }}><IconBanana size={16} className="text-amber-500" /></div>
                <textarea
                  value={simpleInput}
                  onChange={(e) => setSimpleInput(e.target.value)}
                  placeholder="Paste URL (e.g. restoreassist.app) or describe the campaign objective..."
                  rows={5}
                  className="w-full resize-none border-none bg-transparent p-0 text-lg placeholder:text-zinc-700 focus:ring-0"
                  style={{ color: "var(--text)" }}
                />
              </GlassCard>

              {/* Logo Upload Dropzone */}
              <div
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-amber-500/40'); }}
                onDragLeave={(e) => { e.currentTarget.classList.remove('border-amber-500/40'); }}
                onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('border-amber-500/40'); const f = e.dataTransfer.files[0]; if (f) handleLogoUpload(f); }}
                className="relative rounded-xl border border-dashed border-white/10 bg-white/[0.01] p-4 text-center transition-colors hover:border-white/20 cursor-pointer"
                onClick={() => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) handleLogoUpload(f); }; inp.click(); }}
              >
                {logoUrl ? (
                  <div className="flex items-center justify-center gap-3">
                    <img src={logoUrl} alt="Brand Logo" className="h-8 w-8 object-contain rounded" />
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1"><IconCheck size={12} /> Logo uploaded</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <IconUpload size={20} style={{ color: "var(--text-muted)" }} />
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Drop brand logo here</span>
                  </div>
                )}
              </div>
              </>
            ) : clarifyQuestion ? (
              <div className="animate-fadeIn space-y-6">
                <GlassCard className="p-6 border-indigo-500/30 bg-indigo-500/5">
                   <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">Qualifying Inquiry</h3>
                   <p className="text-lg" style={{ color: "var(--text)" }}>{clarifyQuestion}</p>
                </GlassCard>
                <GlassCard className="p-6">
                   <input
                    type="text"
                    autoFocus
                    value={clarifyAnswer}
                    onChange={(e) => setClarifyAnswer(e.target.value)}
                    placeholder="Type your answer..."
                    className="w-full h-12 bg-transparent border-none text-lg focus:ring-0"
                    style={{ color: "var(--text)" }}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerateStrategy(clarifyAnswer)}
                   />
                </GlassCard>
              </div>
            ) : (
              <div className="animate-fadeIn space-y-4">
                 {brief.brandName && (
                   <div className="text-center mb-2">
                     <span className="text-xs text-indigo-400 font-bold uppercase tracking-widest">{brief.brandName}</span>
                     <span className="text-xs text-zinc-600 mx-2">•</span>
                     <span className="text-xs text-zinc-500">{brief.platform || 'LinkedIn'}</span>
                   </div>
                 )}
                 <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-600 mb-2 text-center">Select Marketing Angle</h3>
                 {angles?.map((angle: { id: string; title: string; description: string; icon: string }) => (
                    <button 
                      key={angle.id}
                      onClick={() => {
                        setSelectedAngleId(angle.id);
                        handleGenerateStrategy(undefined, angle.id);
                      }}
                      className="w-full text-left"
                    >
                      <GlassCard className={`p-6 transition-all hover:scale-[1.02] hover:border-indigo-500/30 active:scale-95 ${selectedAngleId === angle.id ? 'border-indigo-500 bg-indigo-500/5' : ''}`}>
                         <div className="flex items-start gap-4">
                            <span className="text-2xl">{angle.icon}</span>
                            <div>
                               <h4 className="text-sm font-bold mb-1" style={{ color: "var(--text)" }}>{angle.title}</h4>
                               <p className="text-xs text-zinc-500 leading-relaxed">{angle.description}</p>
                            </div>
                         </div>
                      </GlassCard>
                    </button>
                 ))}
                 <button onClick={() => setAngles(null)} className="w-full py-2 text-[10px] text-zinc-700 uppercase font-bold hover:text-zinc-500">← Back to description</button>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">{error}</div>
            )}

            {!angles && (
              <button
                onClick={() => clarifyQuestion ? handleGenerateStrategy(clarifyAnswer) : handleGenerateStrategy()}
                disabled={isLoading || (!simpleInput.trim() && !clarifyAnswer.trim())}
                className="w-full h-16 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-sm font-bold text-white shadow-[0_20px_40px_rgba(245,158,11,0.2)] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-40"
              >
                {isLoading ? "Nano Banana is orchestrating..." : clarifyQuestion ? "Answer Inquiry →" : "Deploy AI Orchestrator →"}
              </button>
            )}
            
            <p className="text-center text-[10px] uppercase tracking-widest text-zinc-600 font-bold">
              Powered by VEO 3.1 & Nano Banana 4.0 Pro
            </p>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 2: STRATEGY ════════════════ */}
      {step === "strategy" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Your AI Creative Strategy</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Review the strategy Gemini crafted for <span className="text-indigo-400">{brief.brandName}</span>.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <GlassCard className="p-6 border-indigo-500/20">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400 mb-3">Creative Strategy</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{strategy.creativeStrategy}</p>
            </GlassCard>

            <GlassCard className="p-6 border-purple-500/20">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-400 mb-3">Imagen 4.0 Prompts</h3>
              <div className="space-y-3">
                {strategy.prompts.map((prompt, i) => (
                  <div key={i} className="group relative rounded-lg border p-4" style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 block mb-1.5">Prompt {i + 1}</span>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{prompt}</p>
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
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>{strategy.socialCopy}</p>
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
            <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Your Branded Assets</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Nano Banana 4.0 has generated these high-fidelity visuals for <span className="text-indigo-400">{brief.brandName}</span>.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-3 gap-4 mb-8">
              {strategy.generatedImages?.map((url, i) => (
                <div key={i} className="space-y-2">
                  <GlassCard className={`group relative aspect-square overflow-hidden bg-zinc-900 ${imageFeedback[i]?.rating === 'approve' ? 'border-emerald-500/30' : imageFeedback[i]?.rating === 'reject' ? 'border-red-500/30' : 'border-white/5'}`}>
                    {url ? (
                      <img src={url} alt={`Generated visual ${i+1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-zinc-700 text-xs">Generation Error</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                      <p className="text-[10px] line-clamp-2" style={{ color: "var(--text-secondary)" }}>{strategy.prompts[i]}</p>
                    </div>
                  </GlassCard>
                  {/* Feedback Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setImageFeedback(prev => ({ ...prev, [i]: { ...prev[i], rating: 'approve', note: prev[i]?.note || '' } }))}
                      className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${imageFeedback[i]?.rating === 'approve' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/[0.02] text-zinc-600 border border-white/5 hover:text-emerald-400'}`}
                    ><IconThumbUp size={14} /></button>
                    <button
                      onClick={() => setImageFeedback(prev => ({ ...prev, [i]: { ...prev[i], rating: 'reject', note: prev[i]?.note || '' } }))}
                      className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${imageFeedback[i]?.rating === 'reject' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/[0.02] text-zinc-600 border border-white/5 hover:text-red-400'}`}
                    ><IconThumbDown size={14} /></button>
                  </div>
                  {imageFeedback[i]?.rating === 'reject' && (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        placeholder="What would you change?"
                        value={imageFeedback[i]?.note || ''}
                        onChange={(e) => setImageFeedback(prev => ({ ...prev, [i]: { ...prev[i], note: e.target.value } }))}
                        className="w-full rounded-lg px-3 py-1.5 text-[10px] focus:outline-none"
                        style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text)" }}
                      />
                      <button
                        onClick={async () => {
                          const enhancedPrompt = `${strategy.prompts[i]}. FEEDBACK: ${imageFeedback[i]?.note}`;
                          setIsLoading(true);
                          try {
                            const res = await fetch("/api/generate", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ regeneratePrompt: enhancedPrompt, aspectRatio }),
                            });
                            const data = await res.json();
                            if (data.generatedImages?.[0]) {
                              const imgs = [...(strategy.generatedImages || [])];
                              imgs[i] = data.generatedImages[0];
                              setStrategy({ ...strategy, generatedImages: imgs });
                              setImageFeedback(prev => ({ ...prev, [i]: { rating: null, note: '' } }));
                            }
                          } catch (err) { console.error("Regeneration failed", err); }
                          setIsLoading(false);
                        }}
                        className="w-full h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400 hover:bg-indigo-500/20 transition-all"
                      ><span className="flex items-center justify-center gap-1"><IconRefresh size={12} /> Regenerate</span></button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <button onClick={() => setStep("strategy")} className="h-12 rounded-xl px-6 text-sm font-medium transition-all" style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text-secondary)" }}>
              Back
              </button>
              <div className="flex items-center gap-3 flex-1">
                <button
                  onClick={() => setStep(getNextStep("assets"))}
                  className="flex-1 h-12 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(244,63,94,0.3)]"
                >
                  <span className="flex items-center justify-center gap-2"><IconFilm size={16} /> Animate Every Vision</span>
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
            <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Animate with <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-pink-400">Veo 3.1</span></h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Transform each prompt into an 8-second cinematic video clip with native audio. Aspect: <span className="text-rose-400 font-mono">{aspectRatio}</span>
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            {/* Generate All Button */}
            {!allVideosProcessed && (
              <button onClick={handleAnimateAll}
                className="w-full h-14 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(244,63,94,0.3)]">
                <span className="flex items-center justify-center gap-2"><IconFilm size={16} /> Generate All Videos</span>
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
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{video.prompt.slice(0, 120)}...</p>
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

                {/* Video Feedback Controls */}
                {video.status === "done" && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { const v = [...videos]; v[i] = { ...v[i], feedback: { rating: 'approve', note: '' } }; setVideos(v); }}
                        className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${video.feedback?.rating === 'approve' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/[0.02] text-zinc-600 border border-white/5 hover:text-emerald-400'}`}
                      ><IconThumbUp size={14} /></button>
                      <button
                        onClick={() => { const v = [...videos]; v[i] = { ...v[i], feedback: { rating: 'reject', note: '' } }; setVideos(v); }}
                        className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${video.feedback?.rating === 'reject' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/[0.02] text-zinc-600 border border-white/5 hover:text-red-400'}`}
                      ><IconThumbDown size={14} /></button>
                    </div>
                    {video.feedback?.rating === 'reject' && (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          placeholder="What would you change?"
                          value={video.feedback?.note || ''}
                          onChange={(e) => { const v = [...videos]; v[i] = { ...v[i], feedback: { ...v[i].feedback!, note: e.target.value } }; setVideos(v); }}
                          className="w-full rounded-lg px-3 py-1.5 text-[10px] focus:outline-none"
                          style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text)" }}
                        />
                        <button
                          onClick={() => {
                            const enhancedPrompt = `${video.prompt}. FEEDBACK: ${video.feedback?.note}`;
                            const v = [...videos];
                            v[i] = { ...v[i], prompt: enhancedPrompt, videoUrl: null, status: 'idle', feedback: undefined };
                            setVideos(v);
                            // Auto-trigger regeneration
                            handleAnimatePrompt(i);
                          }}
                          className="w-full h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] font-bold text-rose-400 hover:bg-rose-500/20 transition-all"
                        ><span className="flex items-center justify-center gap-1"><IconRefresh size={12} /> Regenerate Video</span></button>
                      </div>
                    )}
                  </div>
                )}
              </GlassCard>
            ))}

            {/* Navigation */}
            <div className="flex items-center gap-3">
              <button onClick={() => setStep("assets")} className="h-12 rounded-xl px-6 text-sm font-medium transition-all" style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text-secondary)" }}>
              Back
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
            <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Campaign Calendar</h2>
            <p className="text-sm text-zinc-500 max-w-lg mx-auto">
              Choose when your campaign goes live. Nano Banana will auto-sync to your account.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassCard className="p-6">
                <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>Select Date</h3>
                <div className="flex flex-col items-center justify-center p-4 border border-white/5 bg-white/[0.02] rounded-xl h-[280px]">
                  <span className="text-[10px] text-zinc-600 uppercase mb-4">March 2026</span>
                  <div className="grid grid-cols-7 gap-2 w-full text-center">
                    {["S","M","T","W","T","F","S"].map((d, idx) => <div key={idx} className="text-[10px] text-indigo-400 font-bold">{d}</div>)}
                    {Array.from({length: 31}).map((_, i) => (
                      <button key={i} onClick={() => setSelectedDate(i + 1)} className={`h-8 w-8 flex items-center justify-center text-xs rounded-lg transition-colors ${selectedDate === i+1 ? "bg-indigo-500 text-white shadow-lg" : ""}`} style={selectedDate !== i+1 ? { color: "var(--text-muted)" } : undefined}>
                        {i+1}
                      </button>
                    ))}
                  </div>
                </div>
              </GlassCard>

              <div className="space-y-4">
                <GlassCard className="p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>Social Sync</h3>
                  <div className="space-y-3">
                    {PLATFORMS.map(p => {
                      const isConnected = connectedPlatforms.has(p.value) || brief.platform === p.value;
                      return (
                      <div key={p.value} className="flex items-center justify-between p-3 rounded-lg" style={{ border: "1px solid var(--border)", background: "var(--bg-card)" }}>
                        <div className="flex items-center gap-2">
                          <p.Icon size={14} />
                          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{p.label}</span>
                        </div>
                        {isConnected ? (
                          <button
                            onClick={() => {
                              if (brief.platform !== p.value) {
                                setConnectedPlatforms(prev => { const next = new Set(prev); next.delete(p.value); return next; });
                              }
                            }}
                            className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                          >
                            ● Connected
                          </button>
                        ) : (
                          <button
                            onClick={() => setConnectedPlatforms(prev => new Set(prev).add(p.value))}
                            className="text-[10px] font-bold transition-colors"
                            style={{ color: "var(--accent)" }}
                          >
                            Connect
                          </button>
                        )}
                      </div>
                      );
                    })}
                  </div>
                </GlassCard>
                
                <GlassCard className="p-6 border-indigo-500/20">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">Auto-Post Engine</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed italic">{`Nano Banana 4.0 will automatically distribute ${strategy?.generatedImages?.filter(Boolean).length || 0} images and ${videos.filter(v => v.status === 'done').length} video clips over 24 hours${selectedDate ? ` starting March ${selectedDate}th` : ''}.`}</p>
                </GlassCard>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => setStep("animate")} className="h-12 rounded-xl px-6 text-sm font-medium transition-all" style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text-secondary)" }}>
              Back
              </button>
              <button onClick={() => setStep("publish")}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]">
                <span className="flex items-center justify-center gap-2"><IconRocket size={16} /> Deploy Campaign</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STEP 6: PUBLISH (Final Status) ════════════════ */}
      {step === "publish" && strategy && (
        <div className="animate-fadeIn space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Campaign Deployed</h2>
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
                <div className="text-indigo-400 font-bold">{(strategy?.generatedImages?.filter(Boolean).length || 0) + videos.filter(v => v.status === 'done').length} Assets</div>
              </GlassCard>
              <GlassCard className="p-4 border-rose-500/20 text-center">
                <div className="text-xs font-bold text-zinc-500 uppercase mb-1">Launch</div>
                <div className="text-rose-400 font-bold">{selectedDate ? `Mar ${selectedDate}` : 'TBD'}</div>
              </GlassCard>
            </div>

            <GlassCard className="p-6">
              <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>Active Strategy Summary</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-zinc-900">
                    {strategy.generatedImages?.[0] && <img src={strategy.generatedImages[0]} className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1" style={{ color: "var(--text)" }}>{brief.brandName} Spring Collection</h4>
                    <p className="text-xs text-zinc-500 line-clamp-2">{strategy.creativeStrategy}</p>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-zinc-900/50 border border-white/5">
                  <p className="text-xs whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>{strategy.socialCopy.slice(0, 150)}...</p>
                </div>
              </div>
            </GlassCard>

            <button onClick={() => {
              setStep("brief");
              setStrategy(null);
              setVideos([]);
              setAngles(null);
              setSelectedAngleId(null);
              setSimpleInput("");
              setClarifyQuestion(null);
              setClarifyAnswer("");
              setSelectedDate(null);
              setError(null);
              setBrief({ brandName: "", audience: "", platform: "instagram", tone: "bold", objective: "" });
            }} className="w-full h-14 rounded-xl text-sm font-medium transition-all" style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text-secondary)" }}>
              Create Another Campaign
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
