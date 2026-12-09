import { useEffect, useRef } from "react";
import { CheckCircle2, Clock, Lock, RotateCcw, X } from "lucide-react";
import type { CityEvent, MissionItem, NpcProfile } from "../types/game";

interface CityDashboardModalProps {
  open: boolean;
  onClose: () => void;
  npcs: NpcProfile[];
  missions: MissionItem[];
  events: CityEvent[];
  onCompleteMission: (missionId: string) => Promise<void>;
  onResetCity: () => Promise<void>;
}

export function CityDashboardModal({
  open,
  onClose,
  npcs,
  missions,
  events,
  onCompleteMission,
  onResetCity,
}: CityDashboardModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[min(920px,94dvw)] max-h-[88dvh] rounded-2xl border border-slate-800 bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-white">
            Player Dashboard &amp; City Activity
          </h2>
          <p className="text-xs text-slate-400">
            Alex (Street Runner) • Relationships, Missions &amp; Event Log
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetCity}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close dashboard"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="scroll-region grid max-h-[calc(88dvh-70px)] gap-5 p-5 md:grid-cols-2">
        {/* Relationships + Missions */}
        <div className="space-y-5">
          <section>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              NPC Relationships
            </h3>
            <div className="space-y-2.5">
              {npcs.map((npc) => (
                <div
                  key={npc.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white">
                      {npc.name}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        • {npc.locationName}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-cyan-300">
                      {npc.trust}/100
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${npc.trust}%`,
                        backgroundColor: npc.accentColor,
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs capitalize text-slate-400">
                    Tier: {npc.relationship} • Mood: {npc.mood}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              District Missions
            </h3>
            <div className="space-y-2.5">
              {missions.map((mission) => (
                <div
                  key={mission.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white">
                      {mission.title}
                    </span>
                    {mission.status === "locked" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
                        <Lock className="h-3 w-3" /> Trust {mission.minTrust}+
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> {mission.status}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {mission.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500">
                      Contact: {mission.npc.name} • Reward: +{mission.rewardTrust}{" "}
                      Trust
                    </p>
                    {mission.status === "available" && (
                      <button
                        type="button"
                        onClick={() => onCompleteMission(mission.id)}
                        className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500/30"
                      >
                        Complete (+{mission.rewardTrust})
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* City Event Log */}
        <section>
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            City Activity Log
          </h3>
          <div className="space-y-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">
                    {ev.description}
                  </span>
                  {ev.trustDelta !== 0 && (
                    <span
                      className={`shrink-0 font-mono font-semibold ${
                        ev.trustDelta > 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {ev.trustDelta > 0 ? `+${ev.trustDelta}` : ev.trustDelta}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  <span>{new Date(ev.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </dialog>
  );
}
