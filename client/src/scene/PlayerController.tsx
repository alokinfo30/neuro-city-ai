import { Suspense, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CapsuleCollider,
  RigidBody,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import type { NpcId } from "../types/game";
import { NPC_PLACEMENTS, PLAYER_SPAWN } from "./cityLayout";
import {
  PlayerCharacterModel,
  type PlayerAnimationState,
} from "./PlayerCharacterModel";

interface PlayerControllerProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  controlsDisabled?: boolean;
  onNearbyNpcChange: (npcId: NpcId | null) => void;
  onInteractNpc: (npcId: NpcId) => void;
  teleportTarget: [number, number, number] | null;
  onTeleportComplete: () => void;
}

const WALK_SPEED = 3.8;
const RUN_SPEED = 7.6;
const JUMP_VELOCITY = 6.2;
const ACCEL_RATE = 12;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function PlayerController({
  playerPositionRef,
  controlsDisabled = false,
  onNearbyNpcChange,
  onInteractNpc,
  teleportTarget,
  onTeleportComplete,
}: PlayerControllerProps) {
  const bodyRef = useRef<RapierRigidBody | null>(null);
  const avatarRef = useRef<THREE.Group | null>(null);

  const keysRef = useRef<Record<string, boolean>>({});
  const nearbyRef = useRef<NpcId | null>(null);
  const yawRef = useRef(0);
  const pitchRef = useRef(0.32);
  const distanceRef = useRef(6.2);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const facingYawRef = useRef(Math.PI);
  const velocityXZRef = useRef(new THREE.Vector2(0, 0));
  const animRef = useRef<PlayerAnimationState>("Idle");
  const [animState, setAnimState] = useState<PlayerAnimationState>("Idle");

  const { gl, camera } = useThree();
  const { rapier, world } = useRapier();

  // Release held movement keys whenever controls are disabled or text input receives focus
  useEffect(() => {
    if (controlsDisabled) {
      keysRef.current = {};
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock();
      }
    }
  }, [controlsDisabled, gl]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (controlsDisabled || isTypingTarget(e.target) || isTypingTarget(document.activeElement)) {
        keysRef.current = {};
        return;
      }

      keysRef.current[e.code] = true;

      if (e.code === "KeyE" && nearbyRef.current) {
        e.preventDefault();
        onInteractNpc(nearbyRef.current);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onFocusIn = (e: FocusEvent) => {
      if (isTypingTarget(e.target)) {
        keysRef.current = {};
        if (document.pointerLockElement === gl.domElement) {
          document.exitPointerLock();
        }
      }
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("blur", onBlur);
    };
  }, [controlsDisabled, gl, onInteractNpc]);

  // Camera orbit via mouse drag, pointer-lock mouse look, and wheel zoom
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && !draggingRef.current) return;

      const dx = isLocked ? e.movementX : e.clientX - lastPointerRef.current.x;
      const dy = isLocked ? e.movementY : e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current -= dx * 0.0055;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dy * 0.0045,
        0.12,
        1.02
      );
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    const onDoubleClick = () => {
      if (controlsDisabled || isTypingTarget(document.activeElement)) return;
      if (document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      } else {
        document.exitPointerLock?.();
      }
    };

    const onWheel = (e: WheelEvent) => {
      distanceRef.current = THREE.MathUtils.clamp(
        distanceRef.current + e.deltaY * 0.0045,
        3.5,
        13.5
      );
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("dblclick", onDoubleClick);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("dblclick", onDoubleClick);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
    };
  }, [controlsDisabled, gl]);

  // District quick-travel support
  useEffect(() => {
    if (!teleportTarget || !bodyRef.current) return;
    bodyRef.current.setTranslation(
      { x: teleportTarget[0], y: teleportTarget[1], z: teleportTarget[2] },
      true
    );
    bodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    velocityXZRef.current.set(0, 0);
    onTeleportComplete();
  }, [teleportTarget, onTeleportComplete]);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());
  const camTarget = useRef(new THREE.Vector3());
  const desiredCamPos = useRef(new THREE.Vector3());
  const rayOrigin = useRef({ x: 0, y: 0, z: 0 });
  const rayDir = useRef({ x: 0, y: -1, z: 0 });

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const clampedDelta = Math.min(delta, 0.05);
    const inputActive =
      !controlsDisabled && !isTypingTarget(document.activeElement);
    const keys = inputActive ? keysRef.current : {};

    const forwardInput =
      (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0) -
      (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0);
    const strafeInput =
      (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) -
      (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);

    const yaw = yawRef.current;
    forwardVec.current.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    rightVec.current.set(Math.cos(yaw), 0, -Math.sin(yaw));

    moveVec.current
      .set(0, 0, 0)
      .addScaledVector(forwardVec.current, forwardInput)
      .addScaledVector(rightVec.current, strafeInput);

    const wantsMove = moveVec.current.lengthSq() > 0.001;
    if (wantsMove) {
      moveVec.current.normalize();
    }

    const isRunning = Boolean(keys["ShiftLeft"] || keys["ShiftRight"]);
    const targetSpeed = wantsMove ? (isRunning ? RUN_SPEED : WALK_SPEED) : 0;

    // Smooth horizontal velocity ramp so movement feels grounded
    const blend = Math.min(1, clampedDelta * ACCEL_RATE);
    const targetVx = moveVec.current.x * targetSpeed;
    const targetVz = moveVec.current.z * targetSpeed;
    velocityXZRef.current.x = THREE.MathUtils.lerp(
      velocityXZRef.current.x,
      targetVx,
      blend
    );
    velocityXZRef.current.y = THREE.MathUtils.lerp(
      velocityXZRef.current.y,
      targetVz,
      blend
    );

    const pos = body.translation();

    // Safety floor guard in case of extreme physics impulse
    if (pos.y < -3) {
      body.setTranslation(
        { x: PLAYER_SPAWN[0], y: PLAYER_SPAWN[1], z: PLAYER_SPAWN[2] },
        true
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      velocityXZRef.current.set(0, 0);
      return;
    }

    // Raycast downward from lower capsule to detect ground contact
    rayOrigin.current.x = pos.x;
    rayOrigin.current.y = pos.y + 0.35;
    rayOrigin.current.z = pos.z;
    const groundRay = new rapier.Ray(rayOrigin.current, rayDir.current);
    const hit = world.castRay(groundRay, 0.52, true, undefined, undefined, undefined, body);
    const isGrounded = hit !== null;

    const currentVel = body.linvel();
    let nextVy = currentVel.y;
    if (keys["Space"] && isGrounded && Math.abs(currentVel.y) < 0.3) {
      nextVy = JUMP_VELOCITY;
    }

    body.setLinvel(
      {
        x: velocityXZRef.current.x,
        y: nextVy,
        z: velocityXZRef.current.y,
      },
      true
    );

    playerPositionRef.current.set(pos.x, pos.y, pos.z);

    // Determine animation clip from actual horizontal velocity
    const horizontalSpeed = velocityXZRef.current.length();
    let nextAnim: PlayerAnimationState = "Idle";
    if (horizontalSpeed > 5.0) {
      nextAnim = "Run";
    } else if (horizontalSpeed > 0.45) {
      nextAnim = "Walk";
    }

    if (nextAnim !== animRef.current) {
      animRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    // Smoothly rotate character toward direction of travel
    if (avatarRef.current) {
      if (wantsMove) {
        const targetYaw = Math.atan2(moveVec.current.x, moveVec.current.z);
        let diff = targetYaw - facingYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        facingYawRef.current += diff * Math.min(1, clampedDelta * 11);
      }
      avatarRef.current.rotation.y = facingYawRef.current;
    }

    // Smooth third-person follow camera
    const horizDist = Math.cos(pitchRef.current) * distanceRef.current;
    const vertDist = Math.sin(pitchRef.current) * distanceRef.current;

    camTarget.current.set(pos.x, pos.y + 1.45, pos.z);
    desiredCamPos.current.set(
      pos.x + Math.sin(yaw) * horizDist,
      pos.y + 1.45 + vertDist,
      pos.z + Math.cos(yaw) * horizDist
    );

    camera.position.lerp(desiredCamPos.current, Math.min(1, clampedDelta * 9));
    camera.lookAt(camTarget.current);

    // Detect closest NPC within interaction radius
    let closestNpc: NpcId | null = null;
    let closestDistSq = Infinity;
    for (const placement of Object.values(NPC_PLACEMENTS)) {
      const dx = pos.x - placement.position[0];
      const dz = pos.z - placement.position[2];
      const distSq = dx * dx + dz * dz;
      const maxR = placement.interactionRadius;
      if (distSq <= maxR * maxR && distSq < closestDistSq) {
        closestDistSq = distSq;
        closestNpc = placement.npcId;
      }
    }

    if (closestNpc !== nearbyRef.current) {
      nearbyRef.current = closestNpc;
      onNearbyNpcChange(closestNpc);
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={PLAYER_SPAWN}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
    >
      <CapsuleCollider args={[0.5, 0.35]} position={[0, 0.85, 0]} />

      <group ref={avatarRef}>
        <Suspense
          fallback={
            <mesh position={[0, 0.9, 0]} castShadow>
              <capsuleGeometry args={[0.28, 1.0, 4, 8]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          }
        >
          <PlayerCharacterModel animationState={animState} />
        </Suspense>
      </group>
    </RigidBody>
  );
}
