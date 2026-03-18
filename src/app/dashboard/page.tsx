"use client";

import { useState } from "react";
import { CampaignFlow } from "@/components/campaign-flow";
import { VaultInline } from "@/components/vault-inline";
import { GlassCard } from "@/components/ui/glass-card";
import { useTheme } from "@/components/theme-provider";
import { IconSparkles, IconCalendar, IconChart, IconBanana, IconSun, IconMoon, IconTrend } from "@/components/icons";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"builder" | "campaigns" | "analytics">("builder");
  const [flowKey, setFlowKey] = useState(0);
  const { theme, toggleTheme } = useTheme();

  const handleHomeClick = () => {
    setActiveTab("builder");
    setFlowKey(k => k + 1); // Force CampaignFlow to remount (resets all internal state)
  };

  return (
    <div className="flex min-h-screen w-full flex-col selection:bg-indigo-500/30" style={{ background: "var(--bg)", color: "var(--text)" }}>
      {/* ─── HEADER ─── */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between px-8 backdrop-blur-2xl" style={{ borderBottom: "1px solid var(--border)", background: theme === "dark" ? "rgba(28,31,38,0.92)" : "rgba(255,255,255,0.92)" }}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={handleHomeClick}>
            <div className="relative h-8 w-8 rounded-xl bg-gradient-to-br from-yellow-400 via-orange-500 to-rose-600 p-[1px] shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-transform group-hover:scale-105">
              <div className="flex h-full w-full items-center justify-center rounded-[11px]" style={{ background: "var(--bg)" }}>
                <IconBanana size={18} className="text-amber-500" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight" style={{ color: "var(--text)" }}>Nano Banana 4.0</span>
              <span className="text-[10px] uppercase tracking-widest font-bold transition-colors" style={{ color: "var(--text-muted)" }}>Campaign Manager</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 rounded-full p-1" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            {[
              { id: "builder", label: "Studio", Icon: IconSparkles },
              { id: "campaigns", label: "Campaigns", Icon: IconCalendar },
              { id: "analytics", label: "Insights", Icon: IconChart },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? "shadow-lg"
                    : ""
                }`}
                style={{
                  background: activeTab === tab.id ? "var(--bg-card-hover)" : "transparent",
                  color: activeTab === tab.id ? "var(--text)" : "var(--text-muted)",
                }}
              >
                <tab.Icon size={14} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all hover:scale-105"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <IconSun size={14} style={{ color: "var(--text-secondary)" }} /> : <IconMoon size={14} style={{ color: "var(--text-secondary)" }} />}
          </button>
          <div className="w-56">
            <VaultInline />
          </div>
          <div className="h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold shadow-inner" style={{ border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text)" }}>
            PM
          </div>
        </div>
      </header>

      {/* ─── DYNAMIC TAB CONTENT ─── */}
      <main className="flex-1 overflow-y-auto px-8 py-12 md:px-16 lg:px-32">
        <div className="mx-auto max-w-6xl">
          {activeTab === "builder" && (
            <div className="animate-fadeIn">
              <CampaignFlow key={flowKey} />
            </div>
          )}

          {activeTab === "campaigns" && (
            <div className="animate-fadeIn space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-light" style={{ color: "var(--text)" }}>Active Campaigns</h2>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>Manage your scheduled content across 4 platforms.</p>
                </div>
                <button 
                  onClick={handleHomeClick}
                  className="h-10 px-5 rounded-lg text-xs font-bold transition-all"
                  style={{ background: "var(--accent-muted)", border: "1px solid var(--accent)", color: "var(--accent)" }}
                >
                  + New Campaign
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { name: "NeonWear Spring", status: "Active", date: "Mar 18, 2026", progress: 65, color: "from-indigo-500 to-purple-600" },
                  { name: "EcoBrew Launch", status: "Draft", date: "Mar 20, 2026", progress: 10, color: "from-emerald-400 to-teal-500" },
                  { name: "AeroFit Pro", status: "Scheduled", date: "Mar 22, 2026", progress: 0, color: "from-rose-500 to-orange-500" },
                ].map((c) => (
                  <GlassCard key={c.name} className="p-6 group cursor-pointer transition-all">
                    <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${c.color} mb-4`} />
                    <h3 className="text-sm font-semibold mb-1 transition-colors" style={{ color: "var(--text)" }}>{c.name}</h3>
                    <p className="text-[10px] uppercase font-bold mb-4" style={{ color: "var(--text-muted)" }}>{c.date} · {c.status}</p>
                    
                    <div className="space-y-2">
                       <div className="flex items-center justify-between text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>
                          <span>ORCHESTRATION</span>
                          <span>{c.progress}%</span>
                       </div>
                       <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                          <div className={`h-full bg-gradient-to-r ${c.color} transition-all duration-1000`} style={{ width: `${c.progress}%` }} />
                       </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="animate-fadeIn space-y-8">
               <div className="text-center py-20 rounded-3xl" style={{ border: "1px dashed var(--border)", background: "var(--bg-card)" }}>
                  <IconTrend size={40} className="mx-auto mb-4" style={{ color: "var(--text-muted)" }} />
                  <h2 className="text-xl font-medium mb-2" style={{ color: "var(--text)" }}>Insights Engine Loading</h2>
                  <p className="text-sm max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>Connect your business manager to see real-time performance of your AI-generated campaigns.</p>
               </div>
            </div>
          )}
        </div>
      </main>

      {/* ─── FOOTER ─── */}
      <footer style={{ borderTop: "1px solid var(--border)", background: theme === "dark" ? "rgba(28,31,38,0.8)" : "rgba(244,245,247,0.9)" }} className="px-8 py-6">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
            <span>Server: local-node-3000</span>
            <span className="h-1 w-1 rounded-full" style={{ background: "var(--success)" }} />
            <span>AI CORE: GEMINI 3 FLASH + IMAGEN 4.0 + VEO 3.1</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-[10px] transition-colors" style={{ color: "var(--text-muted)" }}>Documentation</a>
            <a href="#" className="text-[10px] transition-colors" style={{ color: "var(--text-muted)" }}>API Status</a>
            <a href="#" className="text-[10px] transition-colors" style={{ color: "var(--text-muted)" }}>v4.0.0</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
