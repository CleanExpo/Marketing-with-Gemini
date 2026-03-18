"use client";

import { useState } from "react";
import { CampaignFlow } from "@/components/campaign-flow";
import { VaultInline } from "@/components/vault-inline";
import { GlassCard } from "@/components/ui/glass-card";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"builder" | "campaigns" | "analytics">("builder");

  return (
    <div className="flex min-h-screen w-full flex-col bg-black text-zinc-400 selection:bg-indigo-500/30">
      {/* ─── AI ORCHESTRATION HEADER ─── */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/5 bg-black/80 px-8 backdrop-blur-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative h-8 w-8 rounded-xl bg-gradient-to-br from-yellow-400 via-orange-500 to-rose-600 p-[1px] shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-transform group-hover:scale-105">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-black">
                <span className="text-lg">🍌</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">Nano Banana 3.1</span>
              <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold group-hover:text-amber-500/50 transition-colors">Campaign Manager</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/5">
            {[
              { id: "builder", label: "Studio", icon: "✨" },
              { id: "campaigns", label: "Campaigns", icon: "📅" },
              { id: "analytics", label: "Insights", icon: "📊" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-white/10 text-white shadow-lg"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02]"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-56">
            <VaultInline />
          </div>
          <div className="h-8 w-8 rounded-full border border-white/10 bg-gradient-to-b from-zinc-800 to-black flex items-center justify-center text-[10px] font-bold text-white shadow-inner">
            PM
          </div>
        </div>
      </header>

      {/* ─── DYNAMIC TAB CONTENT ─── */}
      <main className="flex-1 overflow-y-auto px-8 py-12 md:px-16 lg:px-32">
        <div className="mx-auto max-w-6xl">
          {activeTab === "builder" && (
            <div className="animate-fadeIn">
              <CampaignFlow />
            </div>
          )}

          {activeTab === "campaigns" && (
            <div className="animate-fadeIn space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-light text-white">Active Campaigns</h2>
                  <p className="text-sm text-zinc-500">Manage your scheduled content across 4 platforms.</p>
                </div>
                <button 
                  onClick={() => setActiveTab("builder")}
                  className="h-10 px-5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-400 hover:bg-indigo-500/20 transition-all"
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
                  <GlassCard key={c.name} className="p-6 group cursor-pointer hover:border-white/10 transition-all">
                    <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${c.color} mb-4`} />
                    <h3 className="text-sm font-semibold text-white mb-1 group-hover:text-indigo-400 transition-colors">{c.name}</h3>
                    <p className="text-[10px] text-zinc-600 uppercase font-bold mb-4">{c.date} · {c.status}</p>
                    
                    <div className="space-y-2">
                       <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500">
                          <span>ORCHESTRATION</span>
                          <span>{c.progress}%</span>
                       </div>
                       <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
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
               <div className="text-center py-20 border border-dashed border-white/5 rounded-3xl bg-white/[0.01]">
                  <span className="text-4xl mb-4 block">📈</span>
                  <h2 className="text-xl font-medium text-white mb-2">Insights Engine Loading</h2>
                  <p className="text-sm text-zinc-500 max-w-sm mx-auto">Connect your business manager to see real-time performance of your AI-generated campaigns.</p>
               </div>
            </div>
          )}
        </div>
      </main>

      {/* ─── FOOTER ORCHESTRATION ─── */}
      <footer className="border-t border-white/5 px-8 py-6 bg-black/50">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest text-zinc-700 uppercase">
            <span>Server: local-node-3000</span>
            <span className="h-1 w-1 rounded-full bg-emerald-500" />
            <span>AI CORE: VEO 3.1 PRO + NANO BANANA 3.1</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-[10px] text-zinc-600 hover:text-indigo-400 transition-colors">Documentation</a>
            <a href="#" className="text-[10px] text-zinc-600 hover:text-indigo-400 transition-colors">API Status</a>
            <a href="#" className="text-[10px] text-zinc-600 hover:text-indigo-400 transition-colors">v8.1.0-Refined</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
