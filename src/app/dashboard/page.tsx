import { GlassCard } from "@/components/ui/glass-card";
import { CampaignGenerator } from "@/components/campaign-generator";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-black">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/5 bg-black/50 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-linear-to-tr from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
          <span className="text-lg font-medium tracking-tight text-white">Pomelli Automator</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="/dashboard/settings" className="text-sm font-medium text-zinc-400 transition-colors hover:text-white">
            Vault Settings
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-12 md:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl space-y-12">
          
          <div className="space-y-4">
            <h1 className="text-4xl font-light tracking-tight text-white md:text-5xl lg:text-6xl">
              Campaign <span className="text-transparent bg-clip-text bg-linear-to-r from-zinc-200 to-zinc-500">Orchestration</span>
            </h1>
            <p className="max-w-2xl text-lg text-zinc-400">
              Input your objective. The system will autonomously formulate the creative strategy, generate imagery via Pomelli, and prepare your social assets.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <CampaignGenerator />
            </div>
            
            <div className="space-y-6">
              <GlassCard className="h-full">
                <h3 className="text-sm font-medium uppercase tracking-widest text-zinc-500 mb-4">Recent Generations</h3>
                <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed border-white/10 bg-white/5">
                  <p className="text-sm text-zinc-500">No recent assets generated.</p>
                </div>
              </GlassCard>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
