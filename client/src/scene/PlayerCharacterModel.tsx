import { useEffect, useMemo, useRef } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

export type PlayerAnimationState = "Idle" | "Walk" | "Run";

interface PlayerCharacterModelProps {
  animationState: PlayerAnimationState;
}

const MODEL_PATH = "/models/player.glb";
const FADE_DURATION = 0.22;

export function PlayerCharacterModel({
  animationState,
}: PlayerCharacterModelProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const activeClipRef = useRef<PlayerAnimationState | null>(null);

  const { scene, animations } = useGLTF(MODEL_PATH);

  const clonedScene = useMemo(() => {
    const cloned = cloneSkeleton(scene);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene]);

  const { actions } = useAnimations(animations, rootRef);

  useEffect(() => {
    const nextAction = actions[animationState];
    if (!nextAction) return;

    const prevName = activeClipRef.current;
    if (prevName === animationState) return;

    const prevAction = prevName ? actions[prevName] : null;
    if (prevAction && prevAction !== nextAction) {
      prevAction.fadeOut(FADE_DURATION);
    }

    nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(FADE_DURATION).play();
    activeClipRef.current = animationState;
  }, [actions, animationState]);

  useEffect(() => {
    return () => {
      for (const action of Object.values(actions)) {
        action?.stop();
      }
    };
  }, [actions]);

  return (
    <group ref={rootRef}>
      {/* Soldier.glb faces -Z by default; rotate 180deg so +Z matches atan2(dx, dz) */}
      <primitive object={clonedScene} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
