import { Stars } from "@react-three/drei";
import { STREET_LAMPS } from "./cityLayout";

function StreetLampFixture({
  position,
  armRotationY,
  color,
}: {
  position: [number, number, number];
  armRotationY: number;
  color: string;
}) {
  return (
    <group position={position} rotation={[0, armRotationY, 0]}>
      {/* Tapered lamp pole */}
      <mesh position={[0, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 4.8, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Curved overhang arm */}
      <mesh position={[0, 4.75, 0.45]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, 1.0]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Luminaire housing & warm sodium bulb */}
      <mesh position={[0, 4.68, 0.9]}>
        <boxGeometry args={[0.32, 0.1, 0.46]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.61, 0.9]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.6}
        />
      </mesh>
      <pointLight
        position={[0, 4.4, 0.9]}
        color={color}
        intensity={8.5}
        distance={16}
        decay={2}
      />
    </group>
  );
}

export function CityLighting() {
  return (
    <group>
      {/* Coastal night sky & atmospheric depth fog */}
      <color attach="background" args={["#050a14"]} />
      <fog attach="fog" args={["#060d1a", 34, 118]} />

      {/* Subtle night sky stars */}
      <Stars
        radius={85}
        depth={35}
        count={900}
        factor={2.6}
        saturation={0.2}
        fade
        speed={0.3}
      />

      {/* Coastal twilight sky bounce */}
      <hemisphereLight args={["#4f79b8", "#0b1120", 0.65]} />

      {/* Crisp moonlit key light casting soft city shadows */}
      <directionalLight
        position={[28, 38, 22]}
        intensity={1.25}
        color="#c7dcff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-camera-near={2}
        shadow-camera-far={105}
      />

      {/* Warm urban streetlights */}
      {STREET_LAMPS.map((lamp) => (
        <StreetLampFixture
          key={lamp.id}
          position={lamp.position}
          armRotationY={lamp.armRotationY}
          color={lamp.color}
        />
      ))}
    </group>
  );
}
