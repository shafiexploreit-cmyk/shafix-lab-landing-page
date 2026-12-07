import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ParticleField } from "./ThreeBackground";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const MINT = "#5cebc5";

interface BarProps {
  angle: number;
  color: string;
  z: number;
}

/** One stroke of the X: a polished capsule that picks up colored highlights from the studio lights. */
const Bar = ({ angle, color, z }: BarProps) => (
  <mesh rotation={[0, 0, angle]} position={[0, 0, z]}>
    <capsuleGeometry args={[0.36, 2.3, 24, 64]} />
    <meshPhysicalMaterial
      color={color}
      metalness={0.9}
      roughness={0.14}
      clearcoat={1}
      clearcoatRoughness={0.06}
      iridescence={0.6}
      iridescenceIOR={1.5}
      envMapIntensity={1.8}
    />
  </mesh>
);

/** The Shafix "X" mark in polished metal: eases in, follows the pointer, and tilts away as the hero scrolls out. */
const XMark = ({ reduced }: { reduced: boolean }) => {
  const group = useRef<THREE.Group>(null!);
  const intro = useRef(reduced ? 1 : 0);
  const { viewport, size } = useThree();

  // Landscape: right half, beside the headline. Portrait: smaller, lower right behind the CTAs, clear of the headline.
  const layout = useMemo(() => {
    const portrait = size.width < size.height;
    return portrait
      ? { x: viewport.width * 0.28, y: -viewport.height * 0.035, scale: viewport.width * 0.17 }
      : { x: viewport.width * 0.23, y: viewport.height * 0.02, scale: viewport.height * 0.2 };
  }, [size.width, size.height, viewport.width, viewport.height]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    intro.current = Math.min(1, intro.current + dt * 0.55);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    const t = state.clock.elapsedTime;

    const rotY = px * 0.5 + (reduced ? 0 : Math.sin(t * 0.35) * 0.2) - (1 - e) * 1.4;
    const rotX = -py * 0.32 + scroll * 0.7;
    const rotZ = scroll * 0.9 - (1 - e) * 0.5;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rotX, 4, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, rotY, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, rotZ, 4, dt);
    g.scale.setScalar(layout.scale * (0.72 + 0.28 * e) * (1 - scroll * 0.2));
    g.position.set(layout.x, layout.y + scroll * viewport.height * 0.12, 0);
  });

  return (
    <group ref={group}>
      <Float enabled={!reduced} speed={1.3} rotationIntensity={0.25} floatIntensity={0.5}>
        <Bar angle={Math.PI / 4} color={MINT} z={-0.06} />
        <Bar angle={-Math.PI / 4} color="#e9edf5" z={0.06} />
      </Float>
    </group>
  );
};

/** Hero WebGL scene: ambient particle field + glass X. Pauses when the hero is off screen. */
const HeroScene = () => {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 35], fov: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
        frameloop={reduced ? "demand" : inView ? "always" : "never"}
        // Track the pointer across the whole page: the hero copy sits on top of the canvas.
        eventSource={document.getElementById("root") ?? undefined}
        eventPrefix="client"
      >
        {!reduced && <ParticleField />}
        <XMark reduced={reduced} />
        {/* Studio lights baked once into the environment map: no network fetch, no per-frame cost */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0b0f1c"]} />
          <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={4} position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[7, 7, 1]} color={MINT} />
          <Lightformer form="rect" intensity={3} position={[7, -1, 1]} rotation-y={-Math.PI / 2} scale={[7, 7, 1]} color="#818cf8" />
          <Lightformer form="ring" intensity={3} position={[0, 0, 9]} scale={5} color="#ffffff" />
          <Lightformer form="rect" intensity={1.5} position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[14, 2, 1]} color="#38bdf8" />
        </Environment>
      </Canvas>
    </div>
  );
};

export default HeroScene;
