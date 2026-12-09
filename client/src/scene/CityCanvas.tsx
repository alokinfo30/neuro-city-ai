import { Suspense, useCallback, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Compass, MapPin } from "lucide-react";
import * as THREE from "three";
import type { NpcId, NpcProfile } from "../types/game";
import { CityEnvironment } from "./CityEnvironment";
import { CityMinimap } from "./CityMinimap";
import { NPC_PLACEMENTS, PLAYER_SPAWN } from "./cityLayout";
import { NpcActor } from "./NpcActor";
import { PlayerController } from "./PlayerController";

interface CityCanvasProps {
  npcs: NpcProfile[];
  selectedNpcId: NpcId | null;
  nearbyNpcId: NpcId | null;
  controlsDisabled?: boolean;
  onNearbyNpcChange: (npcId: NpcId | null) => void;
  onSelectNpc: (npcId: NpcId) => void;
}

export function CityCanvas({
  npcs,
  selectedNpcId,
  nearbyNpcId,
  controlsDisabled = false,
  onNearbyNpcChange,
  onSelectNpc,
}: CityCanvasProps) {
  const [teleportTarget, setTeleportTarget] = useState<
    [number, number, number] | null
  >(null);
  const playerPositionRef = useRef(new THREE.Vector3(...PLAYER_SPAWN));

  const handleQuickTravel = (npcId: NpcId) => {
    const placement = NPC_PLACEMENTS[npcId];
    if (!placement) return;
    // Place player just in front of the selected NPC
    const offsetX = npcId === "raju" ? 2.4 : npcId === "kabir" ? -2.4 : 0;
    const offsetZ = npcId === "maya" ? 2.6 : -2.2;
    setTeleportTarget([
      placement.position[0] + offsetX,
      1.1,
      placement.position[2] + offsetZ,
    ]);
    onSelectNpc(npcId);
  };

  const clearTeleport = useCallback(() => {
    setTeleportTarget(null);
  }, []);

  const nearbyNpc = npcs.find((n) => n.id === nearbyNpcId) ?? null;

  return (
    <section
      aria-label="Neuro City 3D World"
      className="relative min-h-[380px] flex-1 bg-slate-950"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        camera={{ position: [0, 5.2, 13.5], fov: 50 }}
      >
        <Suspense fallback={null}>
          <Physics gravity={[0, -20, 0]}>
            <CityEnvironment />

            <PlayerController
              playerPositionRef={playerPositionRef}
              controlsDisabled={controlsDisabled}
              onNearbyNpcChange={onNearbyNpcChange}
              onInteractNpc={onSelectNpc}
              teleportTarget={teleportTarget}
              onTeleportComplete={clearTeleport}
            />

            {npcs.map((npc) => {
              const placement = NPC_PLACEMENTS[npc.id];
              if (!placement) return null;
              return (
                <NpcActor
                  key={npc.id}
                  profile={npc}
                  placement={placement}
                  playerPositionRef={playerPositionRef}
                  isNearby={nearbyNpcId === npc.id}
                  isSelected={selectedNpcId === npc.id}
                  onSelect={() => onSelectNpc(npc.id)}
                />
              );
            })}
          </Physics>
        </Suspense>
      </Canvas>

      {/* Live Minimap Radar */}
      <CityMinimap
        npcs={npcs}
        playerPositionRef={playerPositionRef}
        onSelectDistrict={handleQuickTravel}
      />

      {/* Nearby NPC Prompt Banner */}
      {nearbyNpc && (
        <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-4">
          <button
            type="button"
            onClick={() => onSelectNpc(nearbyNpc.id)}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-cyan-400/60 bg-slate-950/90 px-4 py-1.5 text-xs font-medium text-white shadow-xl backdrop-blur-md transition hover:bg-slate-900"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: nearbyNpc.accentColor }}
            />
            <span>
              Near <strong>{nearbyNpc.name}</strong> ({nearbyNpc.locationName})
            </span>
            <span className="rounded bg-cyan-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              Press E to Talk
            </span>
          </button>
        </div>
      )}

      {/* Bottom HUD: District Quick-Travel + Controls Guide */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/85 p-1.5 backdrop-blur-md">
          {npcs.map((npc) => {
            const active = npc.id === selectedNpcId;
            return (
              <button
                key={npc.id}
                type="button"
                onClick={() => handleQuickTravel(npc.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-slate-800 text-white ring-1 ring-cyan-400/60"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <MapPin
                  className="h-3.5 w-3.5"
                  style={{ color: npc.accentColor }}
                />
                <span>{npc.locationName}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md sm:flex">
          <Compass className="h-3.5 w-3.5 text-cyan-400" />
          <span>
            <strong className="text-white">WASD</strong> Walk •{" "}
            <strong className="text-white">Shift</strong> Sprint •{" "}
            <strong className="text-white">Space</strong> Jump •{" "}
            <strong className="text-white">Drag / Dbl-Click</strong> Camera •{" "}
            <strong className="text-white">Scroll</strong> Zoom •{" "}
            <strong className="text-white">E</strong> Talk
          </span>
        </div>
      </div>
    </section>
  );
}
