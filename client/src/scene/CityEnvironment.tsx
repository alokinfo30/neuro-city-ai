import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { CityLighting } from "./CityLighting";
import { CityProps } from "./CityProps";
import { CityRoads } from "./CityRoads";
import { DistrictBuildings } from "./DistrictBuildings";

function AmbientPatrolDrone() {
  const droneRef = useRef<Group | null>(null);

  useFrame((state) => {
    if (!droneRef.current) return;
    const t = state.clock.elapsedTime * 0.42;
    droneRef.current.position.set(
      Math.sin(t) * 14,
      6.2 + Math.sin(t * 2.4) * 0.35,
      Math.cos(t) * 14
    );
    droneRef.current.rotation.y = t + Math.PI / 2;
  });

  return (
    <group ref={droneRef}>
      <mesh castShadow>
        <boxGeometry args={[1.1, 0.3, 0.7]} />
        <meshStandardMaterial color="#1e293b" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={2.5}
        />
      </mesh>
      <pointLight
        position={[0, -0.5, 0]}
        color="#38bdf8"
        intensity={5.5}
        distance={12}
        decay={2}
      />
    </group>
  );
}

export function CityEnvironment() {
  return (
    <group>
      <CityLighting />
      <CityRoads />
      <DistrictBuildings />
      <CityProps />
      <AmbientPatrolDrone />
    </group>
  );
}
