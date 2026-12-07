import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { MINT, WHITE } from "../../three/orbits";
import { Glow } from "../primitives";

/*
 * 10⁻⁶ The core: the Shafix mark in 3D, a mint core with one bright orbit and its node, plus two faint electron orbits.
 * The mark's orbit is an ellipse 24 × 6.5 turned 28° anticlockwise, its near half passing in front of the core.
 * The core is soft mint like the mark's, not chrome: small and face-on, chrome reflections read as a face.
 */

const LOGO_TILT = Math.acos(6.5 / 24); // tips a circle back until it reads as the mark's ellipse
const ORBIT_R = 0.95;

const RINGS = [
  { z: (28 * Math.PI) / 180, x: -LOGO_TILT, speed: 0.6, start: 0.7, main: true }, // the mark's orbit; its node starts upper right, as drawn
  { z: 1.62, x: -1.2, speed: -0.45, start: 2.4, main: false },
  { z: -0.62, x: -1.12, speed: 0.38, start: 4.1, main: false },
];

/** An electron with a comet tail that fades along the orbit behind it. */
const Electron = ({ speed, start, main, glow, reduced }: { speed: number; start: number; main: boolean; glow: THREE.Texture; reduced: boolean }) => {
  const ref = useRef<THREE.Group>(null!);
  const tail = useMemo(() => {
    const length = main ? 1.5 : 1.1;
    const points = Array.from({ length: 33 }, (_, i) => {
      const a = -Math.sign(speed) * (i / 32) * length;
      return new THREE.Vector3(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0);
    });
    const tubular = 64;
    const radial = 6;
    const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), tubular, main ? 0.012 : 0.006, radial, false);
    const colors: number[] = [];
    for (let i = 0; i <= tubular; i++) {
      const f = Math.pow(1 - i / tubular, 1.6);
      for (let j = 0; j <= radial; j++) colors.push(f, f, f);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
  }, [main, speed]);

  useFrame((state) => {
    ref.current.rotation.z = start + (reduced ? 0 : state.clock.elapsedTime * speed);
  });

  return (
    <group ref={ref}>
      <mesh geometry={tail}>
        <meshBasicMaterial vertexColors transparent opacity={main ? 0.9 : 0.6} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <group position={[ORBIT_R, 0, 0]}>
        <mesh>
          <sphereGeometry args={[main ? 0.06 : 0.035, 20, 20]} />
          <meshBasicMaterial color={WHITE} toneMapped={false} />
        </mesh>
        <Glow map={glow} color={WHITE} scale={main ? 0.45 : 0.28} opacity={0.9} />
      </group>
    </group>
  );
};

export const AtomLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => (
  <group>
    <Glow map={glow} color={MINT} scale={2} opacity={0.5} />
    <mesh>
      <icosahedronGeometry args={[0.38, 24]} />
      <MeshDistortMaterial
        color="#5cebc5"
        emissive="#1a9d7a"
        emissiveIntensity={0.3}
        roughness={0.32}
        metalness={0.1}
        clearcoat={1}
        clearcoatRoughness={0.2}
        envMapIntensity={0.5}
        distort={reduced ? 0.15 : 0.25}
        speed={reduced ? 0 : 1.4}
      />
    </mesh>
    {RINGS.map((ring, i) => (
      <group key={i} rotation-z={ring.z}>
        <group rotation-x={ring.x}>
          <mesh>
            <torusGeometry args={[ORBIT_R, ring.main ? 0.011 : 0.004, 8, 200]} />
            <meshBasicMaterial color={WHITE} transparent opacity={ring.main ? 0.85 : 0.22} depthWrite={false} />
          </mesh>
          <Electron speed={ring.speed} start={ring.start} main={ring.main} glow={glow} reduced={reduced} />
        </group>
      </group>
    ))}
  </group>
);
