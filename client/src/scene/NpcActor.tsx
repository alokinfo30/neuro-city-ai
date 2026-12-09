import { useRef, type MutableRefObject } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import type { NpcProfile } from "../types/game";
import type { NpcWorldPlacement } from "./cityLayout";

interface NpcActorProps {
  profile: NpcProfile;
  placement: NpcWorldPlacement;
  playerPositionRef: MutableRefObject<THREE.Vector3>;
  isNearby: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export function NpcActor({
  profile,
  placement,
  playerPositionRef,
  isNearby,
  isSelected,
  onSelect,
}: NpcActorProps) {
  const visualRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    if (!visualRef.current) return;
    // Gentle idle breathing motion
    visualRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 2.1 + placement.position[0]) * 0.025;

    // Smoothly turn to face the player when nearby, or return to idle facing angle
    let targetYaw = placement.rotationY;
    if (isNearby) {
      const dx = playerPositionRef.current.x - placement.position[0];
      const dz = playerPositionRef.current.z - placement.position[2];
      targetYaw = Math.atan2(dx, dz);
    }

    let diff = targetYaw - visualRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    visualRef.current.rotation.y += diff * Math.min(1, delta * 6);
  });

  return (
    <group position={placement.position}>
      {/* Fixed physical body so the player cannot walk through the NPC */}
      <RigidBody type="fixed" colliders={false}>
        <CapsuleCollider args={[0.45, 0.32]} position={[0, 0.82, 0]} />
      </RigidBody>

      {/* Stylized 3D Humanoid Character */}
      <group
        ref={visualRef}
        rotation={[0, placement.rotationY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Legs */}
        <mesh position={[-0.12, 0.38, 0]} castShadow>
          <boxGeometry args={[0.16, 0.76, 0.18]} />
          <meshStandardMaterial color={placement.pantsColor} roughness={0.8} />
        </mesh>
        <mesh position={[0.12, 0.38, 0]} castShadow>
          <boxGeometry args={[0.16, 0.76, 0.18]} />
          <meshStandardMaterial color={placement.pantsColor} roughness={0.8} />
        </mesh>

        {/* Torso */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[0.46, 0.58, 0.24]} />
          <meshStandardMaterial color={placement.shirtColor} roughness={0.65} />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.31, 1.0, 0]} castShadow>
          <boxGeometry args={[0.13, 0.5, 0.15]} />
          <meshStandardMaterial color={placement.shirtColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.31, 1.0, 0]} castShadow>
          <boxGeometry args={[0.13, 0.5, 0.15]} />
          <meshStandardMaterial color={placement.shirtColor} roughness={0.7} />
        </mesh>

        {/* Head + Hair */}
        <mesh position={[0, 1.48, 0]} castShadow>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial color={placement.skinColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.56, -0.02]} castShadow>
          <sphereGeometry args={[0.175, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={placement.hairColor} roughness={0.85} />
        </mesh>

        {/* Ground proximity / selection ring */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.72, 0.88, 32]} />
          <meshStandardMaterial
            color={placement.accentColor}
            emissive={placement.accentColor}
            emissiveIntensity={isNearby || isSelected ? 2.2 : 0.45}
          />
        </mesh>

        {/* Floating nameplate & interaction prompt */}
        <Html position={[0, 2.08, 0]} center distanceFactor={14}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-lg backdrop-blur-md transition ${
              isNearby
                ? "border-cyan-300 bg-slate-950/90 text-white ring-2 ring-cyan-400/50"
                : "border-slate-700/80 bg-slate-950/75 text-slate-200 hover:border-slate-500"
            }`}
          >
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: placement.accentColor }}
            />
            {profile.name} • {profile.mood}
            {isNearby && (
              <span className="ml-2 rounded bg-cyan-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                Press E
              </span>
            )}
          </button>
        </Html>
      </group>
    </group>
  );
}
