import { type MutableRefObject, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { MINT, ORBITS, SKY, VIOLET, WHITE } from "../three/orbits";
import { PlanetCore, StudioEnvironment } from "../three/planet";
import { useGlowTexture } from "../three/useGlowTexture";
import { WORLD_FOV, WORLD_PLANET_RADIUS, worldCameraZ, worldFocusOffset } from "../three/worldFraming";
import { LAST_LAYER } from "./content";

/*
 * Infinite zoom, "powers of ten" style.
 * Every layer is modelled at the same size around the origin, and the next layer sits at its centre.
 * At depth d, layer i is drawn at scale 10^(d - i): 1 when you are on it, 10× bigger (flying past you) one step later,
 * and 10× smaller (a speck at the centre) one step earlier. Only the two or three layers near d are visible,
 * so the numbers stay small and nothing jitters, however deep you go.
 */

type DepthRef = MutableRefObject<number>;
type Vec2 = [number, number];

const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Seeded random, so layouts are identical on every visit. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Ground-plane layers are tilted back so you look across them, not straight down. */
const TILT = -0.95;

/** Soft disc used to fade layer floors out at the edges. */
const useDiscTexture = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

const Glow = ({ map, color, scale, opacity = 0.8, position }: { map: THREE.Texture; color: string; scale: number; opacity?: number; position?: [number, number, number] }) => (
  <sprite scale={scale} position={position}>
    <spriteMaterial map={map} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);

/* ------------------------------------------------------------------------------------------------ */
/* Camera rig and layer wrapper                                                                      */
/* ------------------------------------------------------------------------------------------------ */

/** Eases the drawn depth toward the scroll depth, shifts the focus clear of the story panels, adds pointer parallax. */
const WorldRig = ({ target, depth, reduced }: { target: DepthRef; depth: DepthRef; reduced: boolean }) => {
  const { camera, size } = useThree();

  // Wide screens: focus 12% right of centre (panels sit left). Narrow screens: 12% above centre (panels sit at the bottom).
  // The hero dive lands the planet on this same spot.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const offset = worldFocusOffset(size.width);
    cam.position.z = worldCameraZ(size.width / size.height);
    cam.setViewOffset(size.width, size.height, -size.width * offset.x, size.height * offset.y, size.width, size.height);
    return () => cam.clearViewOffset();
  }, [camera, size.width, size.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Reduced motion: no continuous zoom, the layers simply swap at each step.
    depth.current = reduced ? Math.round(target.current) : THREE.MathUtils.damp(depth.current, target.current, 3, dt);
    if (!reduced) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.35, 2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, state.pointer.y * 0.25, 2, dt);
    }
  });
  return null;
};

/** Scales a layer by 10^(depth - index) and fades it in as a speck and out as it flies past the camera. */
const Layer = ({ index, depth, children }: { index: number; depth: DepthRef; children: ReactNode }) => {
  const group = useRef<THREE.Group>(null!);

  useFrame(() => {
    const g = group.current;
    const rel = depth.current - index;
    // It appears only once you start moving toward it, so a resting layer is never covered by a speck of the next.
    const fade = rel < 0 ? smoothstep(-1, -0.6, rel) : index === LAST_LAYER ? 1 : 1 - smoothstep(0.35, 0.95, rel);
    g.visible = fade > 0.002;
    if (!g.visible) return;
    g.scale.setScalar(Math.pow(10, rel));
    g.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!material) return;
      for (const m of Array.isArray(material) ? material : [material]) {
        const base = (m.userData.base ??= { opacity: m.opacity, depthWrite: m.depthWrite, transparent: m.transparent });
        // Opaque materials turn transparent only while fading, so a layer at rest renders exactly as designed.
        const transparent = base.transparent || fade < 0.999;
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.opacity = base.opacity * fade;
        // A fading layer stops hiding the next one, which grows out of its centre.
        m.depthWrite = base.depthWrite && fade > 0.98;
      }
    });
  });

  return <group ref={group}>{children}</group>;
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁰ The agency: the planet and its orbiting tech stack                                            */
/* ------------------------------------------------------------------------------------------------ */

const OrbitDot = ({ radius, speed, phase, color, glow, reduced }: { radius: number; speed: number; phase: number; color: string; glow: THREE.Texture; reduced: boolean }) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const a = phase + (reduced ? 0 : state.clock.elapsedTime * speed);
    ref.current.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
  });
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <Glow map={glow} color={color} scale={0.7} opacity={0.85} />
    </group>
  );
};

/** The planet's front surface touches the origin, so zooming in lands you on its surface. */
const PlanetLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => (
  <group position={[0, 0, -WORLD_PLANET_RADIUS]} scale={WORLD_PLANET_RADIUS}>
    <PlanetCore reduced={reduced} glow={glow} />
    {ORBITS.map((orbit, oi) => (
      <group key={oi} rotation={orbit.tilt}>
        <mesh>
          <torusGeometry args={[orbit.radius, 0.011, 8, 160]} />
          <meshBasicMaterial color={WHITE} transparent opacity={0.16} depthWrite={false} />
        </mesh>
        {orbit.satellites.map((s, ni) => (
          <OrbitDot
            key={s.tech}
            radius={orbit.radius}
            speed={orbit.speed}
            phase={(ni / orbit.satellites.length) * Math.PI * 2 + oi * 0.9}
            color={s.color}
            glow={glow}
            reduced={reduced}
          />
        ))}
      </group>
    ))}
  </group>
);

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻¹ The work: a surface of glowing cities                                                         */
/* ------------------------------------------------------------------------------------------------ */

const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5); // base on the ground, grows up along +z

const SurfaceLayer = ({ glow, disc }: { glow: THREE.Texture; disc: THREE.Texture }) => {
  const darkRef = useRef<THREE.InstancedMesh>(null!);
  const litRef = useRef<THREE.InstancedMesh>(null!);

  const city = useMemo(() => {
    const r = seeded(7);
    const clusters: Vec2[] = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      const d = 0.6 + r() * 1.4;
      return [Math.cos(a) * d, Math.sin(a) * d];
    });
    const featured = 1; // the brightest cluster: Rahbar Pro
    const dark: number[][] = [];
    const lit: { b: number[]; color: string }[] = [];
    for (let i = 0; i < 560; i++) {
      const inCluster = i < 400;
      const c = clusters[i % 7];
      const a = r() * Math.PI * 2;
      const rad = inCluster ? 0.34 * Math.pow(r(), 1.4) : 2.9 * Math.sqrt(r());
      const x = (inCluster ? c[0] : 0) + Math.cos(a) * rad;
      const y = (inCluster ? c[1] : 0) + Math.sin(a) * rad;
      if (Math.hypot(x, y) < 0.16) continue; // keep the plaza at the centre clear for the next layer
      const w = 0.028 + r() * 0.04;
      const h = inCluster ? 0.05 + 0.34 * (1 - rad / 0.34) * r() : 0.02 + 0.06 * r();
      const b = [x, y, w, h];
      if (inCluster && i % 7 === featured) lit.push({ b, color: r() < 0.7 ? MINT : WHITE });
      else if (r() < (inCluster ? 0.16 : 0.04)) lit.push({ b, color: r() < 0.5 ? SKY : WHITE });
      else dark.push(b);
    }
    return { dark, lit, featured: clusters[featured] };
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const shade = new THREE.Color();
    city.dark.forEach(([x, y, w, h], i) => {
      darkRef.current.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(w, w, h)));
      darkRef.current.setColorAt(i, shade.setHSL(0.6, 0.35, 0.12 + (i % 5) * 0.025));
    });
    city.lit.forEach(({ b: [x, y, w, h], color }, i) => {
      litRef.current.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(w, w, h)));
      litRef.current.setColorAt(i, shade.set(color));
    });
    for (const mesh of [darkRef.current, litRef.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [city]);

  return (
    <group rotation-x={TILT}>
      <mesh>
        <circleGeometry args={[3.2, 64]} />
        {/* Additive: a soft glow floor, not a dark patch, while it emerges on the planet surface */}
        <meshBasicMaterial map={disc} color="#1d3a52" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <instancedMesh ref={darkRef} args={[unitBox, undefined, city.dark.length]}>
        <meshStandardMaterial roughness={0.55} metalness={0.3} />
      </instancedMesh>
      <instancedMesh ref={litRef} args={[unitBox, undefined, city.lit.length]}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <Glow map={glow} color={MINT} scale={1.1} opacity={0.55} position={[city.featured[0], city.featured[1], 0.25]} />
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻² The process: roads from Research to Launch                                                    */
/* ------------------------------------------------------------------------------------------------ */

const WAYPOINTS: Vec2[] = [
  [-2.2, -1.1], // Research
  [-1.1, 0.55], // Design
  [0, 0], // Build: the crew is at work here, so the next layer opens at this junction
  [1.15, -0.6], // QA
  [2.25, 0.75], // Launch
];

const StreetsLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const dots = useRef<THREE.Group>(null!);

  const { roads, curve } = useMemo(() => {
    // Short segments with colours that fade to black toward the edge (additive blending makes black invisible).
    const r = seeded(11);
    const positions: number[] = [];
    const colors: number[] = [];
    const base = new THREE.Color("#2a4466");
    const add = (x1: number, y1: number, x2: number, y2: number) => {
      for (const [x, y] of [[x1, y1], [x2, y2]]) {
        const f = Math.max(0, 1 - Math.hypot(x, y) / 3);
        positions.push(x, y, 0.002);
        colors.push(base.r * f, base.g * f, base.b * f);
      }
    };
    for (let k = -12; k <= 12; k++) {
      const offX = k * 0.25 + (r() - 0.5) * 0.08;
      const offY = k * 0.25 + (r() - 0.5) * 0.08;
      for (let s = -3; s < 3; s += 0.2) {
        add(offX, s, offX, s + 0.2);
        add(s, offY, s + 0.2, offY);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const path = new THREE.CatmullRomCurve3(WAYPOINTS.map(([x, y]) => new THREE.Vector3(x, y, 0.01)));
    return { roads: geometry, curve: path };
  }, []);

  const tube = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.014, 6), [curve]);

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime * 0.06;
    dots.current.children.forEach((dot, i, all) => {
      dot.position.copy(curve.getPointAt((t + i / all.length) % 1));
    });
  });

  return (
    <group rotation-x={TILT}>
      <lineSegments geometry={roads}>
        <lineBasicMaterial vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <mesh geometry={tube}>
        <meshBasicMaterial color={MINT} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      {WAYPOINTS.map(([x, y], i) => (
        <group key={i} position={[x, y, 0.02]}>
          <mesh>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshBasicMaterial color={WHITE} toneMapped={false} />
          </mesh>
          <Glow map={glow} color={MINT} scale={0.5} opacity={0.7} />
        </group>
      ))}
      <group ref={dots}>
        {Array.from({ length: 14 }, (_, i) => (
          <Glow key={i} map={glow} color={WHITE} scale={0.14} opacity={0.9} />
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻³ The crew: people around a shared core                                                         */
/* ------------------------------------------------------------------------------------------------ */

const CREW = 7;

const CrewLayer = ({ glow, disc, reduced }: { glow: THREE.Texture; disc: THREE.Texture; reduced: boolean }) => {
  const people = useRef<THREE.Group>(null!);
  const spots = useMemo(
    () => Array.from({ length: CREW }, (_, i): Vec2 => {
      const a = (i / CREW) * Math.PI * 2 + 0.3;
      return [Math.cos(a) * 0.95, Math.sin(a) * 0.95];
    }),
    []
  );
  const links = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(spots.flatMap(([x, y]) => [x, y, 0.32, 0, 0, 0.02]), 3));
    return g;
  }, [spots]);

  useFrame((state) => {
    if (reduced) return;
    people.current.children.forEach((p, i) => {
      p.position.z = Math.sin(state.clock.elapsedTime * 1.4 + i) * 0.012;
    });
  });

  return (
    <group rotation-x={TILT}>
      <mesh>
        <circleGeometry args={[2.6, 64]} />
        <meshBasicMaterial map={disc} color="#1a3048" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <group ref={people}>
        {spots.map(([x, y], i) => (
          <group key={i}>
            <group position={[x, y, 0]}>
              <mesh position={[0, 0, 0.14]} rotation-x={Math.PI / 2}>
                <capsuleGeometry args={[0.06, 0.16, 6, 12]} />
                <meshStandardMaterial color="#dfe7f2" emissive={MINT} emissiveIntensity={0.22} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.32]}>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshStandardMaterial color="#f1f5fb" emissive={MINT} emissiveIntensity={0.3} roughness={0.35} />
              </mesh>
              <Glow map={glow} color={i % 3 === 0 ? MINT : SKY} scale={0.38} opacity={0.6} position={[0, 0, 0.02]} />
            </group>
          </group>
        ))}
      </group>
      <lineSegments geometry={links}>
        <lineBasicMaterial color={MINT} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <mesh position={[0, 0, 0.02]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color={MINT} toneMapped={false} />
      </mesh>
      <Glow map={glow} color={MINT} scale={0.55} opacity={0.8} position={[0, 0, 0.02]} />
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻⁴ The AI layer: a neural mesh with pulses running between people                               */
/* ------------------------------------------------------------------------------------------------ */

const NeuralLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const spin = useRef<THREE.Group>(null!);
  const pulseGeo = useRef<THREE.BufferGeometry>(null!);

  const net = useMemo(() => {
    const r = seeded(23);
    const nodes: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0)];
    while (nodes.length < 170) {
      const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
      if (v.length() > 1) continue;
      v.multiplyScalar(2.8);
      v.z *= 0.6;
      if (v.length() < 0.25) continue;
      nodes.push(v);
    }
    const edges: [number, number][] = [];
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => [j, a.distanceToSquared(b)] as const)
        .filter(([j]) => j !== i)
        .sort((x, y) => x[1] - y[1])
        .slice(0, i === 0 ? 6 : 2)
        .forEach(([j]) => edges.push([i, j]));
    });
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
    const edgeGeo = new THREE.BufferGeometry().setFromPoints(edges.flatMap(([i, j]) => [nodes[i], nodes[j]]));
    const pulses = Array.from({ length: 40 }, () => ({ edge: Math.floor(r() * edges.length), t: r(), speed: 0.25 + r() * 0.5 }));
    return { nodes, edges, nodeGeo, edgeGeo, pulses };
  }, []);

  const pulsePositions = useMemo(() => new Float32Array(net.pulses.length * 3), [net]);

  useFrame((state, delta) => {
    if (reduced) return;
    spin.current.rotation.y = state.clock.elapsedTime * 0.05;
    const dt = Math.min(delta, 0.05);
    net.pulses.forEach((p, i) => {
      p.t += p.speed * dt;
      if (p.t > 1) {
        p.t = 0;
        p.edge = Math.floor(Math.random() * net.edges.length);
      }
      const [a, b] = net.edges[p.edge];
      const A = net.nodes[a];
      const B = net.nodes[b];
      pulsePositions.set([A.x + (B.x - A.x) * p.t, A.y + (B.y - A.y) * p.t, A.z + (B.z - A.z) * p.t], i * 3);
    });
    const attr = pulseGeo.current.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) attr.needsUpdate = true;
  });

  return (
    <group ref={spin}>
      <lineSegments geometry={net.edgeGeo}>
        <lineBasicMaterial color={MINT} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points geometry={net.nodeGeo}>
        <pointsMaterial map={glow} color={MINT} size={0.11} sizeAttenuation transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} color={WHITE} size={0.08} sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <Glow map={glow} color={WHITE} scale={0.45} opacity={0.9} />
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻⁵ Our DNA: a double helix, with one base pair crossing the origin                              */
/* ------------------------------------------------------------------------------------------------ */

const PAIRS = 33;
const HELIX_R = 0.34;
const unitRung = new THREE.CylinderGeometry(1, 1, 1, 8);

const DnaLayer = ({ reduced }: { reduced: boolean }) => {
  const twist = useRef<THREE.Group>(null!);
  const beads = useRef<THREE.InstancedMesh>(null!);
  const rungs = useRef<THREE.InstancedMesh>(null!);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < PAIRS; i++) {
      const y = (i - (PAIRS - 1) / 2) * 0.16; // the middle pair sits at y = 0, straight through the origin
      const a = y * 2.2;
      const A = new THREE.Vector3(Math.cos(a) * HELIX_R, y, Math.sin(a) * HELIX_R);
      const B = A.clone().multiply(new THREE.Vector3(-1, 1, -1));
      beads.current.setMatrixAt(i * 2, m.makeTranslation(A.x, A.y, A.z));
      beads.current.setMatrixAt(i * 2 + 1, m.makeTranslation(B.x, B.y, B.z));
      beads.current.setColorAt(i * 2, c.set(MINT));
      beads.current.setColorAt(i * 2 + 1, c.set(SKY));
      const q = new THREE.Quaternion().setFromUnitVectors(up, B.clone().sub(A).normalize());
      rungs.current.setMatrixAt(i, m.compose(new THREE.Vector3(0, y, 0), q, new THREE.Vector3(0.012, HELIX_R * 2, 0.012)));
      rungs.current.setColorAt(i, c.set(i % 2 ? VIOLET : WHITE));
    }
    for (const mesh of [beads.current, rungs.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, []);

  useFrame((state) => {
    if (!reduced) twist.current.rotation.y = state.clock.elapsedTime * 0.25;
  });

  return (
    <group rotation-z={0.55}>
      <group ref={twist}>
        <instancedMesh ref={beads} args={[undefined, undefined, PAIRS * 2]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={rungs} args={[unitRung, undefined, PAIRS]}>
          <meshBasicMaterial toneMapped={false} transparent opacity={0.75} />
        </instancedMesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* 10⁻⁶ The core: an atom, drawn like the Shafix mark                                                */
/* ------------------------------------------------------------------------------------------------ */

const ELECTRON_ORBITS = [
  { z: -0.49, speed: 0.9 }, // -28°: the same tilt as the logo's orbit
  { z: 0.62, speed: -0.7 },
  { z: 1.62, speed: 0.55 },
];

const Electron = ({ speed, glow, reduced }: { speed: number; glow: THREE.Texture; reduced: boolean }) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const a = (reduced ? 0 : state.clock.elapsedTime * speed) + speed * 3;
    ref.current.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0);
  });
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color={WHITE} toneMapped={false} />
      </mesh>
      <Glow map={glow} color={WHITE} scale={0.3} opacity={0.9} />
    </group>
  );
};

const AtomLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const nucleus = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(0.11, 0).getAttribute("position");
    const seen = new Map<string, THREE.Vector3>([["0,0,0", new THREE.Vector3()]]);
    for (let i = 0; i < ico.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(ico, i);
      seen.set(v.toArray().map((n) => n.toFixed(3)).join(","), v);
    }
    return [...seen.values()];
  }, []);
  const spinRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    if (!reduced) spinRef.current.rotation.set(state.clock.elapsedTime * 0.3, state.clock.elapsedTime * 0.2, 0);
  });

  return (
    <group>
      <Glow map={glow} color={MINT} scale={1.1} opacity={0.5} />
      <group ref={spinRef}>
        {nucleus.map((v, i) => (
          <mesh key={i} position={v}>
            <sphereGeometry args={[0.072, 20, 20]} />
            <meshStandardMaterial color={i % 2 ? "#eef3fa" : MINT} emissive={i % 2 ? "#334155" : "#0f5c4a"} emissiveIntensity={0.6} roughness={0.3} metalness={0.2} />
          </mesh>
        ))}
      </group>
      {ELECTRON_ORBITS.map((orbit, i) => (
        <group key={i} rotation-z={orbit.z}>
          <group rotation-x={1.2}>
            <mesh>
              <torusGeometry args={[0.95, 0.005, 6, 160]} />
              <meshBasicMaterial color={WHITE} transparent opacity={0.4} depthWrite={false} />
            </mesh>
            <Electron speed={orbit.speed} glow={glow} reduced={reduced} />
          </group>
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* Scene                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

const StarField = ({ depth, reduced }: { depth: DepthRef; reduced: boolean }) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame(() => {
    if (!reduced) ref.current.rotation.z = depth.current * 0.25;
  });
  return (
    <group ref={ref}>
      <Stars radius={50} depth={30} count={2200} factor={3} saturation={0} fade speed={reduced ? 0 : 0.5} />
    </group>
  );
};

const Layers = ({ depth, reduced }: { depth: DepthRef; reduced: boolean }) => {
  const glow = useGlowTexture();
  const disc = useDiscTexture();
  const layers = [
    <PlanetLayer glow={glow} reduced={reduced} />,
    <SurfaceLayer glow={glow} disc={disc} />,
    <StreetsLayer glow={glow} reduced={reduced} />,
    <CrewLayer glow={glow} disc={disc} reduced={reduced} />,
    <NeuralLayer glow={glow} reduced={reduced} />,
    <DnaLayer reduced={reduced} />,
    <AtomLayer glow={glow} reduced={reduced} />,
  ];
  return (
    <>
      {layers.map((layer, i) => (
        <Layer key={i} index={i} depth={depth}>
          {layer}
        </Layer>
      ))}
    </>
  );
};

/** The Shafix micro universe: scroll depth (in layers) comes in through `target`. */
const WorldScene = ({ target, reduced }: { target: DepthRef; reduced: boolean }) => {
  const depth = useRef(0);
  return (
    <Canvas
      // Long lens from far back: same framing as a close camera, without the fisheye stretch on nearby satellites.
      camera={{ position: [0, 0, 12], fov: WORLD_FOV, near: 0.05, far: 400 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      dpr={[1, 1.5]}
      // The story panels sit on top of the canvas: read the pointer from the whole page.
      eventSource={document.getElementById("root") ?? undefined}
      eventPrefix="client"
    >
      <WorldRig target={target} depth={depth} reduced={reduced} />
      <StarField depth={depth} reduced={reduced} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 5]} intensity={1.6} />
      <Layers depth={depth} reduced={reduced} />
      <StudioEnvironment />
    </Canvas>
  );
};

export default WorldScene;
