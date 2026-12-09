import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { DISTRICT_COLLIDERS } from "./cityLayout";
import { getFacadeWindowTexture, getNeonSignTexture } from "./textures";

function RajusAutoGarage() {
  const industrialTex = useMemo(() => getFacadeWindowTexture("industrial"), []);
  const signTex = useMemo(
    () => getNeonSignTexture("RAJU'S AUTO GARAGE", "24/7 CUSTOM REPAIRS", "#f59e0b"),
    []
  );

  return (
    <group position={[-18.5, 0.08, 17]}>
      {/* Main industrial workshop body */}
      <mesh position={[0, 2.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[11, 5.4, 8.4]} />
        <meshStandardMaterial
          map={industrialTex}
          color="#6e655e"
          roughness={0.78}
          metalness={0.2}
        />
      </mesh>
      {/* Roof parapet & AC units */}
      <mesh position={[0, 5.55, 0]} castShadow>
        <boxGeometry args={[11.4, 0.35, 8.8]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.38} />
      </mesh>
      <mesh position={[-2.5, 6.05, 1.2]} castShadow>
        <boxGeometry args={[2.1, 0.7, 1.5]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Steel service bay overhang canopy */}
      <mesh position={[0, 3.65, -5.2]} castShadow receiveShadow>
        <boxGeometry args={[9.6, 0.24, 2.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Support pillars */}
      <mesh position={[-4.2, 1.8, -6.1]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 3.6, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[4.2, 1.8, -6.1]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 3.6, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Lit service bay opening */}
      <mesh position={[0, 1.75, -4.22]}>
        <planeGeometry args={[6.4, 3.2]} />
        <meshStandardMaterial
          color="#292524"
          emissive="#f59e0b"
          emissiveIntensity={0.22}
          roughness={0.6}
        />
      </mesh>
      {/* Workbench & tool chest silhouette inside bay */}
      <mesh position={[-1.4, 0.5, -4.35]} castShadow>
        <boxGeometry args={[2.4, 1.0, 0.4]} />
        <meshStandardMaterial color="#b91c1c" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Emissive Neon Signboard */}
      <mesh position={[0, 4.55, -4.25]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[7.2, 1.35]} />
        <meshStandardMaterial
          map={signTex}
          emissive="#f59e0b"
          emissiveMap={signTex}
          emissiveIntensity={1.55}
          roughness={0.3}
        />
      </mesh>
      <pointLight
        position={[0, 3.3, -6.0]}
        color="#fbbf24"
        intensity={12}
        distance={16}
        decay={2}
      />
    </group>
  );
}

function MayasTechHub() {
  const glassTex = useMemo(() => getFacadeWindowTexture("glass"), []);
  const signTex = useMemo(
    () => getNeonSignTexture("MAYA TECH HUB", "NEURAL GRID & AI LABS", "#22d3ee"),
    []
  );

  return (
    <group position={[0, 0.08, -20.5]}>
      {/* Podium lobby structure */}
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[13, 4.8, 9.5]} />
        <meshStandardMaterial
          map={glassTex}
          color="#8ab4c9"
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>
      {/* Upper modern tower */}
      <mesh position={[0, 7.2, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 4.8, 7.6]} />
        <meshStandardMaterial
          map={glassTex}
          color="#a5d8ea"
          metalness={0.78}
          roughness={0.16}
        />
      </mesh>
      {/* Entrance canopy */}
      <mesh position={[0, 3.35, 5.4]} castShadow>
        <boxGeometry args={[7.8, 0.22, 2.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Illuminated glass atrium doors */}
      <mesh position={[0, 1.65, 4.78]}>
        <planeGeometry args={[5.8, 3.1]} />
        <meshStandardMaterial
          color="#0e7490"
          emissive="#06b6d4"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.12}
        />
      </mesh>
      {/* Emissive Neon Signboard */}
      <mesh position={[0, 4.25, 4.82]}>
        <planeGeometry args={[7.4, 1.35]} />
        <meshStandardMaterial
          map={signTex}
          emissive="#22d3ee"
          emissiveMap={signTex}
          emissiveIntensity={1.6}
          roughness={0.25}
        />
      </mesh>
      {/* Rooftop comms spire */}
      <mesh position={[0, 11.4, -0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.18, 3.6, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 13.3, -0.3]}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={3.2}
        />
      </mesh>
      <pointLight
        position={[0, 4.0, 6.6]}
        color="#22d3ee"
        intensity={13}
        distance={18}
        decay={2}
      />
    </group>
  );
}

function KabirsNightLounge() {
  const brickTex = useMemo(() => getFacadeWindowTexture("brick"), []);
  const signTex = useMemo(
    () => getNeonSignTexture("KABIR'S NIGHT LOUNGE", "UNDERPASS CLUB • VIP", "#c084fc"),
    []
  );

  return (
    <group position={[18.5, 0.08, 17]}>
      {/* Brick & dark slate club structure */}
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[11, 6.4, 8.4]} />
        <meshStandardMaterial
          map={brickTex}
          color="#786382"
          roughness={0.78}
          metalness={0.18}
        />
      </mesh>
      {/* Roof cornice */}
      <mesh position={[0, 6.55, 0]} castShadow>
        <boxGeometry args={[11.4, 0.35, 8.8]} />
        <meshStandardMaterial color="#1f162c" roughness={0.65} />
      </mesh>
      {/* Velvet marquee awning */}
      <mesh position={[0, 3.25, -5.0]} castShadow>
        <boxGeometry args={[6.2, 0.3, 2.2]} />
        <meshStandardMaterial color="#3b0764" roughness={0.55} />
      </mesh>
      {/* Glowing club entrance */}
      <mesh position={[0, 1.5, -4.22]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.8, 2.9]} />
        <meshStandardMaterial
          color="#4c1d95"
          emissive="#9333ea"
          emissiveIntensity={0.65}
        />
      </mesh>
      {/* Emissive Neon Signboard */}
      <mesh position={[0, 4.55, -4.25]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[7.4, 1.35]} />
        <meshStandardMaterial
          map={signTex}
          emissive="#a855f7"
          emissiveMap={signTex}
          emissiveIntensity={1.65}
          roughness={0.3}
        />
      </mesh>
      <pointLight
        position={[0, 3.4, -6.0]}
        color="#a855f7"
        intensity={13}
        distance={17}
        decay={2}
      />
    </group>
  );
}

function UrbanInfillBlocks() {
  const glassTex = useMemo(() => getFacadeWindowTexture("glass"), []);
  const brickTex = useMemo(() => getFacadeWindowTexture("brick"), []);

  return (
    <group>
      {/* Northwest mid-rise apartment/office block */}
      <group position={[-19, 0.08, -18]}>
        <mesh position={[0, 6, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 12, 10]} />
          <meshStandardMaterial
            map={brickTex}
            color="#58556b"
            roughness={0.75}
          />
        </mesh>
        <mesh position={[0, 12.2, 0]} castShadow>
          <boxGeometry args={[12.4, 0.4, 10.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
      </group>

      {/* Northeast modern coastal mid-rise */}
      <group position={[19, 0.08, -18]}>
        <mesh position={[0, 7, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 14, 10]} />
          <meshStandardMaterial
            map={glassTex}
            color="#647d96"
            metalness={0.6}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 14.2, 0]} castShadow>
          <boxGeometry args={[12.4, 0.4, 10.4]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function DistrictBuildings() {
  return (
    <group>
      <RajusAutoGarage />
      <MayasTechHub />
      <KabirsNightLounge />
      <UrbanInfillBlocks />

      {/* Physics Colliders matching DISTRICT_COLLIDERS */}
      {DISTRICT_COLLIDERS.map((col) => (
        <RigidBody
          key={col.id}
          type="fixed"
          colliders={false}
          position={col.position}
        >
          <CuboidCollider
            args={[col.size[0] / 2, col.size[1] / 2, col.size[2] / 2]}
          />
        </RigidBody>
      ))}
    </group>
  );
}
