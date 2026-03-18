import { CampaignFlow } from "@/components/campaign-flow";
import { VaultInline } from "@/components/vault-inline";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-black">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/5 bg-black/80 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="relative h-6 w-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 animate-pulse opacity-30" />
          </div>
          <span className="text-sm font-medium tracking-tight text-white">Pomelli Automator</span>
          <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-indigo-400">
            Gemini 3
          </span>
        </div>
        <div className="w-64">
          <VaultInline />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-10 md:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <CampaignFlow />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-4">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <p className="text-[10px] text-zinc-700">Powered by Google Gemini 3 Flash · Pomelli Labs</p>
          <p className="text-[10px] text-zinc-700">GSD Framework v1.0</p>
        </div>
      </footer>
    </div>
  );
}
