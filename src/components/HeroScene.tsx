import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Html, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { ParticleField } from "./ThreeBackground";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const MINT = "#5cebc5";
const WHITE = "#e9edf5";
const SKY = "#7dd3fc";
const VIOLET = "#a5b4fc";

interface Satellite {
  tech: string;
  /** Revealed when the satellite is clicked: what this tool means for the client. */
  word: string;
  color: string;
}

// Three tilted orbits around the planet; each satellite is part of the tech stack.
const ORBITS: { radius: number; tilt: [number, number, number]; speed: number; satellites: Satellite[] }[] = [
  {
    radius: 1.9,
    tilt: [1.18, 0, 0.32],
    speed: 0.24,
    satellites: [
      { tech: "React", word: "Feels instant", color: WHITE },
      { tech: "Next.js", word: "Found on Google", color: MINT },
      { tech: "Node.js", word: "Real-time", color: WHITE },
    ],
  },
  {
    radius: 2.4,
    tilt: [1.32, 0, -0.55],
    speed: -0.17,
    satellites: [
      { tech: "Figma", word: "Pixel-perfect", color: MINT },
      { tech: "After Effects", word: "Scroll-stopping", color: SKY },
      { tech: "Flutter", word: "One codebase", color: WHITE },
    ],
  },
  {
    radius: 2.95,
    tilt: [1.02, 0.35, 0.95],
    speed: 0.13,
    satellites: [
      { tech: "AWS", word: "Never sleeps", color: SKY },
      { tech: "LangChain", word: "AI that acts", color: VIOLET },
    ],
  },
];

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

interface SatelliteProps extends Satellite {
  radius: number;
  phase: number;
  speed: number;
  glow: THREE.Texture;
  interactive: boolean;
  reduced: boolean;
  active: boolean;
  onSelect: (tech: string) => void;
  onHover: (hovering: boolean) => void;
  portal: MutableRefObject<HTMLElement>;
}

/**
 * A tech-stack satellite riding its orbit. Hovering stops it so it is easy to catch; clicking reveals its word.
 * The label dims while the satellite passes behind the planet.
 */
const SatelliteNode = (props: SatelliteProps) => {
  const { tech, word, color, radius, phase, speed, glow, interactive, reduced, active, onSelect, onHover, portal } = props;
  const node = useRef<THREE.Group>(null!);
  const labelRef = useRef<HTMLDivElement>(null);
  const angle = useRef(phase);
  const [hovered, setHovered] = useState(false);
  const world = useMemo(() => new THREE.Vector3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);
  const lit = hovered || active;

  // Never leave a pointer cursor behind if the scene unmounts mid-hover.
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reduced && !lit) angle.current += speed * dt;
    const n = node.current;
    n.position.set(Math.cos(angle.current) * radius, Math.sin(angle.current) * radius, 0);
    const target = lit ? 1.8 : 1;
    n.scale.setScalar(reduced ? target : THREE.MathUtils.damp(n.scale.x, target, 8, dt));
    if (labelRef.current && n.parent?.parent) {
      n.getWorldPosition(world);
      n.parent.parent.getWorldPosition(center);
      labelRef.current.style.opacity = lit || world.z >= center.z ? "1" : "0.3";
    }
  });

  const handlers = interactive
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          onHover(true);
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          setHovered(false);
          onHover(false);
          document.body.style.cursor = "";
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(tech);
        },
      }
    : {};

  return (
    <group ref={node}>
      <mesh>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <sprite scale={0.7}>
        <spriteMaterial map={glow} color={color} transparent opacity={lit ? 1 : 0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {/* Invisible, generous hit area covering the satellite and its label: the dot alone is too small to catch */}
      {interactive && (
        <mesh visible={false} position={[0, 0.1, 0]} {...handlers}>
          <sphereGeometry args={[0.32, 12, 12]} />
        </mesh>
      )}
      {interactive && (
        <Html ref={labelRef} portal={portal} center position={[0, 0.22, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: "none", transition: "opacity 0.4s" }}>
          {/* Zero-size anchor: the label grows upward from the satellite instead of covering it */}
          <div className="relative size-0">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
              {active ? (
                <div className="flex flex-col items-center whitespace-nowrap rounded-2xl border border-primary/30 bg-[#0b0f1a]/85 px-4 py-2.5 shadow-[0_0_40px_-8px_rgba(var(--primary-rgb),0.55)] backdrop-blur-md duration-300 animate-in fade-in zoom-in-90 slide-in-from-bottom-2 motion-reduce:animate-none">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary/80">{tech}</span>
                  <span className="text-accent-gradient mt-0.5 font-serif text-2xl italic leading-none">{word}</span>
                </div>
              ) : (
                <span
                  className={cn(
                    "block whitespace-nowrap rounded-full border bg-[#0b0f1a]/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider backdrop-blur transition-colors duration-300",
                    hovered ? "border-primary/50 text-white" : "border-white/10 text-white/85"
                  )}
                >
                  {tech}
                </span>
              )}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

interface CoreSystemProps {
  reduced: boolean;
  portal: MutableRefObject<HTMLElement>;
  active: string | null;
  onSelect: (tech: string) => void;
}

/** The planet: liquid chrome that ripples, wrapped in a soft mint halo, with the tech stack in orbit around it. */
const CoreSystem = ({ reduced, portal, active, onSelect }: CoreSystemProps) => {
  const system = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const intro = useRef(reduced ? 1 : 0);
  const glow = useGlowTexture();
  // While a satellite is hovered or open, the system holds still so the target does not slide away from the cursor.
  const [hovering, setHovering] = useState(false);
  const hold = hovering || active !== null;
  const aim = useRef({ x: 0, y: 0 });
  const { viewport, size } = useThree();
  // Labels and clicks on tablet and up; on phones the scene sits behind the CTAs and stays decorative.
  const interactive = size.width >= 768;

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
    if (!reduced && !hold) aim.current = { x: state.pointer.x, y: state.pointer.y };
    const { x: px, y: py } = aim.current;
    const t = state.clock.elapsedTime;

    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.16 + scroll * 0.5, 3.5, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.26 - (1 - e) * 0.9, 3.5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, scroll * 0.4, 3.5, dt);
    g.scale.setScalar(layout.scale * (0.6 + 0.4 * e) * (1 - scroll * 0.2));
    g.position.set(layout.x, layout.y + scroll * viewport.height * 0.12, 0);

    if (core.current && !reduced) core.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.025);
  });

  return (
    <group ref={system}>
      <Float enabled={!reduced && !hold} speed={1.2} rotationIntensity={0.15} floatIntensity={0.35}>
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

        {/* Orbits and their satellites */}
        {ORBITS.map((orbit, oi) => (
          <group key={oi} rotation={orbit.tilt}>
            <mesh>
              <torusGeometry args={[orbit.radius, 0.011, 8, 160]} />
              <meshBasicMaterial color={WHITE} transparent opacity={0.16} depthWrite={false} />
            </mesh>
            {orbit.satellites.map((satellite, ni) => (
              <SatelliteNode
                key={satellite.tech}
                {...satellite}
                radius={orbit.radius}
                phase={(ni / orbit.satellites.length) * Math.PI * 2 + oi * 0.9}
                speed={orbit.speed}
                glow={glow}
                interactive={interactive}
                reduced={reduced}
                active={active === satellite.tech}
                onSelect={onSelect}
                onHover={setHovering}
                portal={portal}
              />
            ))}
          </group>
        ))}
      </Float>
    </group>
  );
};

/** Hero WebGL scene: ambient particle field + planet with the tech stack in orbit. Pauses when the hero is off screen. */
const HeroScene = () => {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [active, setActive] = useState<string | null>(null);

  // A revealed word fades back to its label after a few seconds; clicking it again closes it sooner.
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setActive(null), 5000);
    return () => window.clearTimeout(timer);
  }, [active]);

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
        onPointerMissed={() => setActive(null)}
      >
        {!reduced && <ParticleField />}
        <CoreSystem
          reduced={reduced}
          portal={wrapRef as MutableRefObject<HTMLElement>}
          active={active}
          onSelect={(tech) => setActive((current) => (current === tech ? null : tech))}
        />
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
