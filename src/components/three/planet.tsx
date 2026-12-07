import type { Ref } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { MINT } from "./orbits";

interface PlanetCoreProps extends Omit<ThreeElements["mesh"], "ref"> {
  reduced: boolean;
  glow: THREE.Texture;
  /** Halo opacity behind the planet. */
  halo?: number;
  coreRef?: Ref<THREE.Mesh>;
}

/** The planet: liquid chrome that ripples, wrapped in a soft mint halo. Radius 1. */
export const PlanetCore = ({ reduced, glow, halo = 0.45, coreRef, ...meshProps }: PlanetCoreProps) => (
  <>
    <sprite scale={5.2} position={[0, 0, -0.4]}>
      <spriteMaterial map={glow} color={MINT} transparent opacity={halo} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
    <mesh ref={coreRef} {...meshProps}>
      <icosahedronGeometry args={[1, 48]} />
      <MeshDistortMaterial
        color="#a8f5df"
        emissive="#0d3b31"
        emissiveIntensity={0.5}
        metalness={0.85}
        roughness={0.18}
        clearcoat={1}
        clearcoatRoughness={0.08}
        iridescence={0.8}
        iridescenceIOR={1.4}
        envMapIntensity={2.2}
        distort={reduced ? 0.2 : 0.32}
        speed={reduced ? 0 : 1.6}
      />
    </mesh>
  </>
);

/**
 * Studio lights baked once into the environment map: no network fetch, no per-frame cost.
 * `rotation` turns the reflections; a big planet seen face-on needs them off-centre, or they read as eyes and a smile.
 */
export const StudioEnvironment = ({ rotation }: { rotation?: [number, number, number] }) => (
  <Environment resolution={256} frames={1} environmentRotation={rotation}>
    <color attach="background" args={["#0b0f1c"]} />
    <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 2, 1]} color="#ffffff" />
    <Lightformer form="rect" intensity={4} position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[7, 7, 1]} color={MINT} />
    <Lightformer form="rect" intensity={3} position={[7, -1, 1]} rotation-y={-Math.PI / 2} scale={[7, 7, 1]} color="#818cf8" />
    <Lightformer form="circle" intensity={6} position={[-4, 4, 7]} scale={2.5} color="#ffffff" />
    <Lightformer form="rect" intensity={2} position={[0, 0, -9]} scale={[16, 8, 1]} color="#6d5dfc" />
    <Lightformer form="rect" intensity={1.5} position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[14, 2, 1]} color="#38bdf8" />
  </Environment>
);
