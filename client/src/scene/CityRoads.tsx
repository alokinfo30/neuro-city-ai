import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { getAsphaltTexture, getSidewalkTexture } from "./textures";

function CrosswalkStripes({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map((offset) => (
        <mesh
          key={offset}
          position={[offset, 0.028, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.55, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

export function CityRoads() {
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const sidewalkTex = useMemo(() => getSidewalkTexture(), []);

  return (
    <group>
      {/* Solid ground physics plane */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[45, 0.5, 45]} position={[0, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[90, 90]} />
          <meshStandardMaterial color="#0d131f" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Reflective Coastal Bay Water flanking the outer shoreline */}
      <mesh position={[0, -0.22, -62]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 62]} />
        <meshStandardMaterial
          color="#061b2e"
          metalness={0.85}
          roughness={0.14}
        />
      </mesh>
      <mesh position={[-68, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[64, 180]} />
        <meshStandardMaterial
          color="#061b2e"
          metalness={0.85}
          roughness={0.14}
        />
      </mesh>

      {/* Raised Concrete Sidewalk Quadrants (4 corners around the cross boulevard) */}
      {[
        [-19.5, -19.5],
        [19.5, -19.5],
        [-19.5, 19.5],
        [19.5, 19.5],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.04, z]} receiveShadow>
          <boxGeometry args={[29, 0.08, 29]} />
          <meshStandardMaterial
            map={sidewalkTex}
            color="#3b4557"
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>
      ))}

      {/* Main North-South & East-West Asphalt Urban Boulevard */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.4, 68]} />
        <meshStandardMaterial
          map={asphaltTex}
          color="#232934"
          roughness={0.48}
          metalness={0.18}
        />
      </mesh>
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[68, 9.4]} />
        <meshStandardMaterial
          map={asphaltTex}
          color="#232934"
          roughness={0.48}
          metalness={0.18}
        />
      </mesh>

      {/* Subtle wet-asphalt center lane lines */}
      {[-28, -22, -16, -10, 10, 16, 22, 28].map((offset) => (
        <group key={offset}>
          <mesh position={[0, 0.025, offset]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.18, 2.8]} />
            <meshStandardMaterial color="#eab308" roughness={0.6} />
          </mesh>
          <mesh position={[offset, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.8, 0.18]} />
            <meshStandardMaterial color="#eab308" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Intersection Crosswalks */}
      <CrosswalkStripes position={[0, 0, -6.2]} />
      <CrosswalkStripes position={[0, 0, 6.2]} />
      <CrosswalkStripes position={[-6.2, 0, 0]} rotationY={Math.PI / 2} />
      <CrosswalkStripes position={[6.2, 0, 0]} rotationY={Math.PI / 2} />

      {/* Coastal Waterfront Promenade Edge along North Border */}
      <mesh position={[0, 0.16, -33.2]} receiveShadow castShadow>
        <boxGeometry args={[70, 0.32, 1.4]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>
    </group>
  );
}
