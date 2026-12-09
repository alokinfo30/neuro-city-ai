import { Activity, Cpu, LayoutDashboard, Sparkles } from "lucide-react";
import type { HealthStatus } from "../types/game";

interface TopBarProps {
  health: HealthStatus | null;
  onOpenDashboard: () => void;
}

export function TopBar({ health, onOpenDashboard }: TopBarProps) {
  const isLiveGemini = Boolean(health?.geminiConfigured);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-slate-950/95 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 ring-1 ring-cyan-400/40">
          <Cpu className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-white sm:text-base">
            NEURO CITY AI
          </h1>
          <p className="text-xs text-slate-400">
            3D Open-World City • Persistent NPC Memory Prototype
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
            isLiveGemini
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-amber-500/40 bg-amber-500/10 text-amber-300"
          }`}
          title={
            isLiveGemini
              ? `Connected to ${health?.geminiModel}`
              : "Set GEMINI_API_KEY in server/.env for live AI dialogue"
          }
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isLiveGemini
            ? `Gemini Live (${health?.geminiModel})`
            : "Offline Fallback Mode"}
        </span>

        <span className="hidden items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 md:inline-flex">
          <Activity className="h-3.5 w-3.5 text-cyan-400" />
          SQLite: {health?.database === "sqlite-connected" ? "Ready" : "Checking"}
        </span>

        <button
          type="button"
          onClick={onOpenDashboard}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-cyan-500/60 hover:bg-slate-800"
        >
          <LayoutDashboard className="h-3.5 w-3.5 text-cyan-400" />
          City Dashboard
        </button>
      </div>
    </header>
  );
}
