import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Float, Html } from "@react-three/drei";
import * as THREE from "three";
import { ParticleField } from "./ThreeBackground";
import { ORBITS, type Satellite, WHITE } from "./three/orbits";
import { PlanetCore, StudioEnvironment } from "./three/planet";
import { useGlowTexture } from "./three/useGlowTexture";
import { worldFocusOffset, worldPlanetRatio } from "./three/worldFraming";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { ENTER_WORLD_EVENT, loadWorld } from "@/pages/loadWorld";
import { cn } from "@/lib/utils";

const DIVE_SECONDS = 0.9;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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
  diving: boolean;
  onEnter: () => void;
}

/** The planet with the tech stack in orbit. Click the planet to dive into the Shafix micro universe. */
const CoreSystem = ({ reduced, portal, active, onSelect, diving, onEnter }: CoreSystemProps) => {
  const system = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const intro = useRef(reduced ? 1 : 0);
  const dive = useRef(0);
  const diveFrom = useRef<{ x: number; y: number; s: number } | null>(null);
  const glow = useGlowTexture();
  const { viewport, size } = useThree();
  // Labels and satellite clicks on tablet and up; on phones the satellites stay decorative. The planet is clickable everywhere.
  const interactive = size.width >= 768 && !diving;
  // While a satellite or the planet is hovered (or a word is open), the system holds still so the target does not slide away.
  const [hovering, setHovering] = useState(false);
  const [planetHover, setPlanetHover] = useState(false);
  const hold = hovering || planetHover || active !== null || diving;
  const aim = useRef({ x: 0, y: 0 });

  // Landscape: right half beside the headline. Phone portrait: right of the CTAs, clear of the headline.
  // Tablet portrait: smaller, lower, between the CTAs and the service pills, clear of the subcopy.
  const layout = useMemo(() => {
    if (size.width >= size.height) return { x: viewport.width * 0.25, y: viewport.height * 0.01, scale: viewport.height * 0.1 };
    if (size.width >= 640) return { x: viewport.width * 0.29, y: -viewport.height * 0.085, scale: viewport.height * 0.058 };
    return { x: viewport.width * 0.24, y: -viewport.height * 0.035, scale: viewport.width * 0.095 };
  }, [size.width, size.height, viewport.width, viewport.height]);

  // Where the dive ends: the exact spot and size the planet has on /world, so the handover is seamless.
  const diveTo = useMemo(() => {
    const offset = worldFocusOffset(size.width);
    return {
      x: viewport.width * offset.x,
      y: viewport.height * offset.y,
      s: (viewport.height / 2) * worldPlanetRatio(size.width / size.height),
    };
  }, [size.width, size.height, viewport.width, viewport.height]);

  useFrame((state, delta) => {
    const g = system.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (core.current && !reduced) core.current.scale.setScalar((planetHover ? 1.06 : 1) + Math.sin(t * 1.3) * 0.025);

    if (diving) {
      diveFrom.current ??= { x: g.position.x, y: g.position.y, s: g.scale.x };
      dive.current = Math.min(1, dive.current + dt / DIVE_SECONDS);
      const k = easeInOutCubic(dive.current);
      const from = diveFrom.current;
      g.position.set(THREE.MathUtils.lerp(from.x, diveTo.x, k), THREE.MathUtils.lerp(from.y, diveTo.y, k), 0);
      g.scale.setScalar(THREE.MathUtils.lerp(from.s, diveTo.s, k));
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0, 6, dt);
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, 0, 6, dt);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, 0, 6, dt);
      return;
    }

    intro.current = Math.min(1, intro.current + dt * 0.5);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    if (!reduced && !hold) aim.current = { x: state.pointer.x, y: state.pointer.y };
    const { x: px, y: py } = aim.current;

    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.16 + scroll * 0.5, 3.5, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.26 - (1 - e) * 0.9, 3.5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, scroll * 0.4, 3.5, dt);
    g.scale.setScalar(layout.scale * (0.6 + 0.4 * e) * (1 - scroll * 0.2));
    g.position.set(layout.x, layout.y + scroll * viewport.height * 0.12, 0);
  });

  return (
    <group ref={system}>
      <Float enabled={!reduced && !hold} speed={1.2} rotationIntensity={0.15} floatIntensity={0.35}>
        <PlanetCore
          reduced={reduced}
          glow={glow}
          halo={planetHover ? 0.7 : 0.45}
          coreRef={core}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            if (diving) return;
            e.stopPropagation();
            setPlanetHover(true);
            loadWorld();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setPlanetHover(false);
            document.body.style.cursor = "";
          }}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            document.body.style.cursor = "";
            onEnter();
          }}
        />
        {interactive && planetHover && (
          <Html portal={portal} center position={[0, 1.45, 0]} zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
            <span className="block whitespace-nowrap rounded-full border border-primary/40 bg-[#0b0f1a]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary backdrop-blur duration-300 animate-in fade-in zoom-in-90 motion-reduce:animate-none">
              ✦ Step inside
            </span>
          </Html>
        )}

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
  const navigate = useNavigate();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [active, setActive] = useState<string | null>(null);
  const [diving, setDiving] = useState(false);
  const diveTimer = useRef<number>();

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

  // Dive: the planet flies to where /world shows it, the screen fades to ink, then the route changes.
  const enter = useCallback(() => {
    if (diving) return;
    loadWorld();
    setActive(null);
    if (reduced) {
      navigate("/world");
      return;
    }
    setDiving(true);
    diveTimer.current = window.setTimeout(() => navigate("/world"), DIVE_SECONDS * 1000 + 150);
  }, [diving, reduced, navigate]);

  useEffect(() => () => window.clearTimeout(diveTimer.current), []);

  // The "Step inside" link in the hero copy asks for the same dive.
  useEffect(() => {
    const onEnter = (e: Event) => {
      e.preventDefault();
      enter();
    };
    window.addEventListener(ENTER_WORLD_EVENT, onEnter);
    return () => window.removeEventListener(ENTER_WORLD_EVENT, onEnter);
  }, [enter]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 35], fov: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
        frameloop={reduced ? "demand" : inView || diving ? "always" : "never"}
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
          diving={diving}
          onEnter={enter}
        />
        <StudioEnvironment />
      </Canvas>
      {/* Fade to ink at the end of the dive; lives on <body> so it covers the nav and hero copy too */}
      {createPortal(
        <div
          aria-hidden="true"
          className={cn(
            "fixed inset-0 z-[100] bg-background transition-opacity delay-[550ms] duration-500",
            diving ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          )}
        />,
        document.body
      )}
    </div>
  );
};

export default HeroScene;
