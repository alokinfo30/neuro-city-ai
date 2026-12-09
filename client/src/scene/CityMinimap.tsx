import { useEffect, useRef, type MutableRefObject } from "react";
import type * as THREE from "three";
import type { NpcId, NpcProfile } from "../types/game";
import { CITY_HALF_EXTENT, NPC_PLACEMENTS } from "./cityLayout";

interface CityMinimapProps {
  npcs: NpcProfile[];
  playerPositionRef: MutableRefObject<THREE.Vector3>;
  onSelectDistrict: (npcId: NpcId) => void;
}

const SIZE = 112;

function worldToMini(coord: number): number {
  const normalized = (coord + CITY_HALF_EXTENT) / (CITY_HALF_EXTENT * 2);
  return Math.max(8, Math.min(SIZE - 8, normalized * SIZE));
}

export function CityMinimap({
  npcs,
  playerPositionRef,
  onSelectDistrict,
}: CityMinimapProps) {
  const playerDotRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const syncDot = () => {
      if (playerDotRef.current) {
        const { x, z } = playerPositionRef.current;
        playerDotRef.current.setAttribute("cx", worldToMini(x).toFixed(1));
        playerDotRef.current.setAttribute("cy", worldToMini(z).toFixed(1));
      }
      rafId = requestAnimationFrame(syncDot);
    };
    rafId = requestAnimationFrame(syncDot);
    return () => cancelAnimationFrame(rafId);
  }, [playerPositionRef]);

  return (
    <div
      aria-label="Neuro City Minimap"
      className="pointer-events-auto absolute left-3 top-3 rounded-xl border border-slate-800/90 bg-slate-950/85 p-2 shadow-lg backdrop-blur-md"
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="block rounded-lg bg-slate-900/90"
      >
        {/* Cross roads */}
        <rect x={SIZE / 2 - 6} y={0} width={12} height={SIZE} fill="#1e293b" />
        <rect x={0} y={SIZE / 2 - 6} width={SIZE} height={12} fill="#1e293b" />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={10}
          fill="none"
          stroke="#0284c7"
          strokeOpacity={0.5}
          strokeWidth={1.5}
        />

        {/* NPC markers */}
        {npcs.map((npc) => {
          const placement = NPC_PLACEMENTS[npc.id];
          if (!placement) return null;
          const cx = worldToMini(placement.position[0]);
          const cy = worldToMini(placement.position[2]);
          return (
            <g
              key={npc.id}
              onClick={() => onSelectDistrict(npc.id)}
              className="cursor-pointer"
            >
              <title>{`${npc.name} — ${npc.locationName}`}</title>
              <circle
                cx={cx}
                cy={cy}
                r={5.5}
                fill={placement.accentColor}
                stroke="#020617"
                strokeWidth={1.5}
              />
            </g>
          );
        })}

        {/* Live player dot */}
        <circle
          ref={playerDotRef}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={4.5}
          fill="#38bdf8"
          stroke="#ffffff"
          strokeWidth={1.5}
        />
      </svg>
      <p className="mt-1 text-center text-[10px] font-medium tracking-wide text-slate-400">
        RADAR • N ↑
      </p>
    </div>
  );
}
