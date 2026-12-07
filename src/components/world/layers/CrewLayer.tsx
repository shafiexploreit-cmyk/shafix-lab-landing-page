import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, SKY, VIOLET } from "../../three/orbits";
import { WORLD_TAGS } from "../content";
import { Glow, Label } from "../primitives";
import { TILT, type Vec2, useScreenTexture } from "../util";

/* 10⁻³ The crew: one person per discipline, each at a holo screen, all wired into your project at the centre. */

const CREW = WORLD_TAGS.crew.length;
const RADIUS = 0.95;
const PROJECT_Z = 0.2;
const PULSES_PER_LINK = 2;
const TINTS = [MINT, SKY, VIOLET];

const Person = ({ angle, role, tint, glow, screen }: { angle: number; role: string; tint: string; glow: THREE.Texture; screen: THREE.Texture }) => (
  // Local +x points away from the centre, so the screen at -x sits between the person and the project.
  <group position={[Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS, 0]} rotation-z={angle}>
    <mesh position={[0, 0, 0.14]} rotation-x={Math.PI / 2}>
      <capsuleGeometry args={[0.058, 0.15, 8, 16]} />
      <meshPhysicalMaterial color="#e3e9f3" emissive={tint} emissiveIntensity={0.18} roughness={0.32} metalness={0.1} clearcoat={0.6} />
    </mesh>
    <mesh position={[0, 0, 0.315]}>
      <sphereGeometry args={[0.054, 24, 24]} />
      <meshPhysicalMaterial color="#f3f6fb" emissive={tint} emissiveIntensity={0.22} roughness={0.28} clearcoat={0.8} />
    </mesh>
    <mesh position={[-0.2, 0, 0.2]} rotation={[Math.PI / 2, Math.PI / 2, 0]}>
      <planeGeometry args={[0.24, 0.17]} />
      <meshBasicMaterial map={screen} color={tint} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0, 0.003]}>
      <ringGeometry args={[0.09, 0.1, 48]} />
      <meshBasicMaterial color={tint} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
    <Glow map={glow} color={tint} scale={0.42} opacity={0.5} position={[0, 0, 0.02]} />
    <Label text={role} height={0.085} position={[0, 0, 0.4]} anchor="above" dot={tint} />
  </group>
);

export const CrewLayer = ({ glow, disc, reduced }: { glow: THREE.Texture; disc: THREE.Texture; reduced: boolean }) => {
  const people = useRef<THREE.Group>(null!);
  const project = useRef<THREE.Group>(null!);
  const pulseGeo = useRef<THREE.BufferGeometry>(null!);
  const screen = useScreenTexture();

  const spots = useMemo(() => Array.from({ length: CREW }, (_, i) => (i / CREW) * Math.PI * 2 + 0.3), []);
  const ends = useMemo(() => spots.map((a): Vec2 => [Math.cos(a) * (RADIUS - 0.2), Math.sin(a) * (RADIUS - 0.2)]), [spots]);
  const links = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(ends.flatMap(([x, y]) => [x, y, 0.2, 0, 0, PROJECT_Z]), 3));
    return g;
  }, [ends]);
  const pulsePositions = useMemo(() => new Float32Array(CREW * PULSES_PER_LINK * 3), []);

  useFrame((state) => {
    const time = reduced ? 0 : state.clock.elapsedTime;
    people.current.children.forEach((p, i) => {
      p.position.z = reduced ? 0 : Math.sin(time * 1.4 + i) * 0.01;
    });
    project.current.rotation.z = time * 0.4;
    // Work flows in from every screen to the project.
    ends.forEach(([x, y], i) => {
      for (let k = 0; k < PULSES_PER_LINK; k++) {
        const t = (time * 0.35 + k / PULSES_PER_LINK + i * 0.17) % 1;
        pulsePositions.set([x * (1 - t), y * (1 - t), 0.2 + (PROJECT_Z - 0.2) * t], (i * PULSES_PER_LINK + k) * 3);
      }
    });
    const attr = pulseGeo.current.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) attr.needsUpdate = true;
  });

  return (
    <group rotation-x={TILT}>
      <mesh>
        <circleGeometry args={[2.6, 64]} />
        <meshBasicMaterial map={disc} color="#1a3048" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {[0.45, RADIUS, 1.5, 2.1].map((r, i) => (
        <mesh key={r} position={[0, 0, 0.001]}>
          <ringGeometry args={[r - 0.004, r + 0.004, 128]} />
          <meshBasicMaterial color={MINT} transparent opacity={0.28 - i * 0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}

      <group ref={people}>
        {spots.map((angle, i) => (
          <Person key={i} angle={angle} role={WORLD_TAGS.crew[i]} tint={TINTS[i % TINTS.length]} glow={glow} screen={screen} />
        ))}
      </group>

      <lineSegments geometry={links}>
        <lineBasicMaterial color={MINT} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} color="#ffffff" size={0.06} sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {/* Your project: a small planet of its own, spinning at the centre of the table */}
      <group position={[0, 0, PROJECT_Z]}>
        <mesh>
          <icosahedronGeometry args={[0.09, 8]} />
          <meshPhysicalMaterial
            color="#a8f5df"
            emissive="#0d3b31"
            emissiveIntensity={0.5}
            metalness={0.85}
            roughness={0.18}
            clearcoat={1}
            iridescence={0.8}
            envMapIntensity={2.2}
          />
        </mesh>
        <group ref={project} rotation-x={0.4}>
          <mesh>
            <torusGeometry args={[0.16, 0.004, 6, 96]} />
            <meshBasicMaterial color="#e9edf5" transparent opacity={0.6} depthWrite={false} />
          </mesh>
          <mesh position={[0.16, 0, 0]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
        <Glow map={glow} color={MINT} scale={0.75} opacity={0.75} />
        <Label text={WORLD_TAGS.project} variant="serif" color="#d7fff3" height={0.13} position={[0, 0, 0.2]} anchor="above" />
      </group>
    </group>
  );
};
