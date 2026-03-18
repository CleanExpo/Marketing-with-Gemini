import { CampaignGenerator } from "@/components/campaign-generator";
import { VaultInline } from "@/components/vault-inline";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-black">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/5 bg-black/80 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="relative h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 animate-pulse opacity-40" />
          </div>
          <span className="text-lg font-medium tracking-tight text-white">Pomelli Automator</span>
          <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-indigo-400">
            Gemini 3
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-10 md:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl space-y-10">
          
          {/* Hero Section */}
          <div className="space-y-4">
            <h1 className="text-4xl font-light tracking-tight text-white md:text-5xl lg:text-6xl">
              Campaign <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Orchestration</span>
            </h1>
            <p className="max-w-2xl text-base text-zinc-500">
              Input your objective. The system will autonomously formulate the creative strategy, generate imagery via Pomelli, and prepare your social assets.
            </p>
          </div>

          {/* Grid: Campaign Generator + Sidebar */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <CampaignGenerator />
            </div>
            
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Inline Vault */}
              <VaultInline />

              {/* System Status */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">System Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">Orchestration Engine</span>
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                      <span className="text-xs text-emerald-400">Online</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">Model</span>
                    <span className="text-xs text-zinc-400 font-mono">gemini-3-flash</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">POM-Bridge</span>
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.6)]" />
                      <span className="text-xs text-amber-400">Standby</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Generations */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500 mb-4">Recent Generations</h3>
                <div className="flex h-[120px] items-center justify-center rounded-lg border border-dashed border-white/5">
                  <p className="text-xs text-zinc-600">No recent assets.</p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
