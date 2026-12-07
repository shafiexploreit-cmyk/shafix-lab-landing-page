import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Html, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { ParticleField } from "./ThreeBackground";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const MINT = "#5cebc5";
const WHITE = "#e9edf5";
const SKY = "#7dd3fc";
const VIOLET = "#a5b4fc";

// Three tilted orbits around the AI core; every service rides one of them.
const ORBITS = [
  { radius: 1.9, tilt: [1.18, 0, 0.32], speed: 0.24, nodes: [["Web", WHITE], ["Mobile", MINT], ["Backend", WHITE]] },
  { radius: 2.4, tilt: [1.32, 0, -0.55], speed: -0.17, nodes: [["UI/UX", MINT], ["Motion", SKY], ["Content", WHITE]] },
  { radius: 2.95, tilt: [1.02, 0.35, 0.95], speed: 0.13, nodes: [["Cloud", SKY], ["AI/ML", VIOLET]] },
] as const;

/** Soft radial sprite used for the core halo and node glows (built once, no image fetch). */
const useGlowTexture = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

interface NodeProps {
  label: string;
  color: string;
  radius: number;
  phase: number;
  speed: number;
  glow: THREE.Texture;
  showLabel: boolean;
  reduced: boolean;
  portal: MutableRefObject<HTMLElement>;
}

/** A service riding its orbit. Its label dims while the node passes behind the core. */
const ServiceNode = ({ label, color, radius, phase, speed, glow, showLabel, reduced, portal }: NodeProps) => {
  const node = useRef<THREE.Group>(null!);
  const labelRef = useRef<HTMLDivElement>(null);
  const angle = useRef(phase);
  const world = useMemo(() => new THREE.Vector3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!reduced) angle.current += speed * Math.min(delta, 0.05);
    node.current.position.set(Math.cos(angle.current) * radius, Math.sin(angle.current) * radius, 0);
    if (labelRef.current && node.current.parent?.parent) {
      node.current.getWorldPosition(world);
      node.current.parent.parent.getWorldPosition(center);
      labelRef.current.style.opacity = world.z < center.z ? "0.3" : "1";
    }
  });

  return (
    <group ref={node}>
      <mesh>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <sprite scale={0.7}>
        <spriteMaterial map={glow} color={color} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {showLabel && (
        <Html ref={labelRef} portal={portal} center position={[0, 0.3, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: "none", transition: "opacity 0.4s" }}>
          <span className="whitespace-nowrap rounded-full border border-white/10 bg-[#0b0f1a]/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/85 backdrop-blur">
            {label}
          </span>
        </Html>
      )}
    </group>
  );
};

/** The AI core: liquid chrome that ripples, wrapped in a soft mint halo, with every service in orbit around it. */
const CoreSystem = ({ reduced, portal }: { reduced: boolean; portal: MutableRefObject<HTMLElement> }) => {
  const system = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const intro = useRef(reduced ? 1 : 0);
  const glow = useGlowTexture();
  const { viewport, size } = useThree();
  const showLabels = size.width >= 768;

  // Landscape: right half beside the headline. Phone portrait: right of the CTAs, clear of the headline.
  // Tablet portrait: smaller, lower, between the CTAs and the service pills, clear of the subcopy.
  const layout = useMemo(() => {
    if (size.width >= size.height) return { x: viewport.width * 0.25, y: viewport.height * 0.01, scale: viewport.height * 0.1 };
    if (size.width >= 640) return { x: viewport.width * 0.29, y: -viewport.height * 0.085, scale: viewport.height * 0.058 };
    return { x: viewport.width * 0.24, y: -viewport.height * 0.035, scale: viewport.width * 0.095 };
  }, [size.width, size.height, viewport.width, viewport.height]);

  useFrame((state, delta) => {
    const g = system.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    intro.current = Math.min(1, intro.current + dt * 0.5);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    const t = state.clock.elapsedTime;

    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.25 + scroll * 0.5, 3.5, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.4 - (1 - e) * 0.9, 3.5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, scroll * 0.4, 3.5, dt);
    g.scale.setScalar(layout.scale * (0.6 + 0.4 * e) * (1 - scroll * 0.2));
    g.position.set(layout.x, layout.y + scroll * viewport.height * 0.12, 0);

    if (core.current && !reduced) core.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.025);
  });

  return (
    <group ref={system}>
      <Float enabled={!reduced} speed={1.2} rotationIntensity={0.15} floatIntensity={0.35}>
        {/* Halo behind the core */}
        <sprite scale={5.2} position={[0, 0, -0.4]}>
          <spriteMaterial map={glow} color={MINT} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>

        {/* Liquid-chrome AI core */}
        <mesh ref={core}>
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

        {/* Orbits and their services */}
        {ORBITS.map((orbit, oi) => (
          <group key={oi} rotation={orbit.tilt as unknown as THREE.Euler}>
            <mesh>
              <torusGeometry args={[orbit.radius, 0.011, 8, 160]} />
              <meshBasicMaterial color={WHITE} transparent opacity={0.16} depthWrite={false} />
            </mesh>
            {orbit.nodes.map(([label, color], ni) => (
              <ServiceNode
                key={label}
                label={label}
                color={color}
                radius={orbit.radius}
                phase={(ni / orbit.nodes.length) * Math.PI * 2 + oi * 0.9}
                speed={orbit.speed}
                glow={glow}
                showLabel={showLabels}
                reduced={reduced}
                portal={portal}
              />
            ))}
          </group>
        ))}
      </Float>
    </group>
  );
};

/** Hero WebGL scene: ambient particle field + AI core with orbiting services. Pauses when the hero is off screen. */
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
        <CoreSystem reduced={reduced} portal={wrapRef as MutableRefObject<HTMLElement>} />
        {/* Studio lights baked once into the environment map: no network fetch, no per-frame cost */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0b0f1c"]} />
          <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={4} position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[7, 7, 1]} color={MINT} />
          <Lightformer form="rect" intensity={3} position={[7, -1, 1]} rotation-y={-Math.PI / 2} scale={[7, 7, 1]} color="#818cf8" />
          <Lightformer form="circle" intensity={6} position={[-4, 4, 7]} scale={2.5} color="#ffffff" />
          <Lightformer form="rect" intensity={2} position={[0, 0, -9]} scale={[16, 8, 1]} color="#6d5dfc" />
          <Lightformer form="rect" intensity={1.5} position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[14, 2, 1]} color="#38bdf8" />
        </Environment>
      </Canvas>
    </div>
  );
};

export default HeroScene;
