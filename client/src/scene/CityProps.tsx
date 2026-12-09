import { useMemo } from "react";
import { getFacadeWindowTexture } from "./textures";

function ParkedVehicle({
  position,
  rotationY = 0,
  color,
}: {
  position: [number, number, number];
  rotationY?: number;
  color: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Lower chassis */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.7, 0.62, 1.78]} />
        <meshStandardMaterial color={color} metalness={0.65} roughness={0.28} />
      </mesh>
      {/* Upper cabin */}
      <mesh position={[-0.15, 0.98, 0]} castShadow>
        <boxGeometry args={[2.0, 0.54, 1.48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.18} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-1.1, 0.28, 0.86],
        [1.1, 0.28, 0.86],
        [-1.1, 0.28, -0.86],
        [1.1, 0.28, -0.86],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.2, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>
      ))}
      {/* Glowing headlights & taillights */}
      <mesh position={[1.86, 0.5, 0.55]}>
        <boxGeometry args={[0.05, 0.14, 0.28]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[1.86, 0.5, -0.55]}>
        <boxGeometry args={[0.05, 0.14, 0.28]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[-1.86, 0.5, 0.55]}>
        <boxGeometry args={[0.05, 0.14, 0.28]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[-1.86, 0.5, -0.55]}>
        <boxGeometry args={[0.05, 0.14, 0.28]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

function CoastalPalmTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Planter base */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.65, 0.72, 0.44, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      {/* Curved palm trunk segments */}
      <mesh position={[0, 1.45, 0]} rotation={[0.06, 0, 0.04]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 2.3, 8]} />
        <meshStandardMaterial color="#5b4332" roughness={0.92} />
      </mesh>
      <mesh position={[0.1, 3.1, 0.1]} rotation={[0.12, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 1.4, 8]} />
        <meshStandardMaterial color="#654b38" roughness={0.92} />
      </mesh>
      {/* Radiating palm fronds */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[0.16, 3.8, 0.14]}
          rotation={[0.45, (i * Math.PI) / 3, 0]}
          castShadow
        >
          <boxGeometry args={[0.35, 0.08, 1.9]} />
          <meshStandardMaterial color="#1f5c34" roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function StreetBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.1, 0.56]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.72, -0.22]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.9, 0.38, 0.08]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </mesh>
      <mesh position={[-0.75, 0.21, 0]} castShadow>
        <boxGeometry args={[0.12, 0.42, 0.46]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} />
      </mesh>
      <mesh position={[0.75, 0.21, 0]} castShadow>
        <boxGeometry args={[0.12, 0.42, 0.46]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} />
      </mesh>
    </group>
  );
}

function SidewalkBollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.1, 0.84, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.1, 8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function DistantSkyline() {
  const skylineTex = useMemo(() => getFacadeWindowTexture("skyline"), []);

  const towers: Array<{
    pos: [number, number, number];
    size: [number, number, number];
    beaconColor: string;
  }> = [
    { pos: [-56, 18, -48], size: [11, 36, 11], beaconColor: "#ef4444" },
    { pos: [-38, 23, -55], size: [12, 46, 12], beaconColor: "#38bdf8" },
    { pos: [-18, 16, -54], size: [10, 32, 10], beaconColor: "#ef4444" },
    { pos: [14, 26, -58], size: [13, 52, 13], beaconColor: "#22d3ee" },
    { pos: [35, 20, -52], size: [11, 40, 11], beaconColor: "#ef4444" },
    { pos: [54, 15, -46], size: [12, 30, 12], beaconColor: "#a855f7" },
    { pos: [-52, 15, 22], size: [11, 30, 11], beaconColor: "#f59e0b" },
    { pos: [52, 19, 18], size: [12, 38, 12], beaconColor: "#a855f7" },
    { pos: [-28, 14, 52], size: [13, 28, 11], beaconColor: "#ef4444" },
    { pos: [26, 17, 54], size: [12, 34, 12], beaconColor: "#38bdf8" },
  ];

  return (
    <group>
      {towers.map((t, i) => (
        <group key={i} position={t.pos}>
          <mesh>
            <boxGeometry args={t.size} />
            <meshStandardMaterial
              map={skylineTex}
              color="#3b4f6e"
              emissive="#1e3a5f"
              emissiveMap={skylineTex}
              emissiveIntensity={0.75}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[0, t.size[1] / 2 + 0.6, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshStandardMaterial
              color={t.beaconColor}
              emissive={t.beaconColor}
              emissiveIntensity={2.8}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CityProps() {
  return (
    <group>
      {/* Parked Vehicles */}
      <ParkedVehicle position={[-15.2, 0.08, 9.6]} rotationY={0.35} color="#b45309" />
      <ParkedVehicle position={[6.4, 0.08, -6.5]} rotationY={Math.PI / 2} color="#0284c7" />
      <ParkedVehicle position={[-6.4, 0.08, 16.5]} rotationY={-Math.PI / 2} color="#475569" />
      <ParkedVehicle position={[16.5, 0.08, -5.8]} rotationY={0} color="#6d28d9" />

      {/* Coastal Palm Trees */}
      <CoastalPalmTree position={[-8.2, 0.08, -8.2]} />
      <CoastalPalmTree position={[8.2, 0.08, -8.2]} />
      <CoastalPalmTree position={[-8.2, 0.08, 8.2]} />
      <CoastalPalmTree position={[8.2, 0.08, 8.2]} />
      <CoastalPalmTree position={[-22, 0.08, -30]} />
      <CoastalPalmTree position={[0, 0.08, -30.5]} />
      <CoastalPalmTree position={[22, 0.08, -30]} />

      {/* Plaza & Sidewalk Street Furniture */}
      <StreetBench position={[-5.8, 0.08, -11.5]} rotationY={Math.PI / 2} />
      <StreetBench position={[5.8, 0.08, -11.5]} rotationY={-Math.PI / 2} />
      <StreetBench position={[-14.5, 0.08, -6.2]} rotationY={0} />
      <StreetBench position={[14.5, 0.08, -6.2]} rotationY={0} />

      <SidewalkBollard position={[-4.8, 0.08, -8.2]} />
      <SidewalkBollard position={[4.8, 0.08, -8.2]} />
      <SidewalkBollard position={[-4.8, 0.08, 8.2]} />
      <SidewalkBollard position={[4.8, 0.08, 8.2]} />

      {/* Distant Coastal Skyline */}
      <DistantSkyline />
    </group>
  );
}
