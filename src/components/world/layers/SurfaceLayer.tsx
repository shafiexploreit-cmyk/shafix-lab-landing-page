import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, SKY, WHITE } from "../../three/orbits";
import { WORLD_TAGS } from "../content";
import { Glow, Label } from "../primitives";
import { TILT, type Vec2, edgeFade, makeBuildingMaterial, seeded, useBeamTexture } from "../util";

/* 10⁻¹ The work: cities of lit towers, linked by arcs of light, with a beacon over the brightest one. */

const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5); // base on the ground, grows up along +z
const FEATURED = 1; // the brightest cluster: Rahbar Pro
const PULSES_PER_ARC = 2;
const scratch = new THREE.Vector3();

/** Faint street grid under the cities, brightest in the middle. */
const useGridGeometry = () =>
  useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const base = new THREE.Color("#1d3a58");
    const add = (x: number, y: number) => {
      const f = edgeFade(x, y, 3);
      positions.push(x, y, 0.001);
      colors.push(base.r * f, base.g * f, base.b * f);
    };
    for (let k = -15; k <= 15; k++) {
      for (let s = -3; s < 3; s += 0.2) {
        add(k * 0.2, s);
        add(k * 0.2, s + 0.2);
        add(s, k * 0.2);
        add(s + 0.2, k * 0.2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);

export const SurfaceLayer = ({ glow, disc, reduced }: { glow: THREE.Texture; disc: THREE.Texture; reduced: boolean }) => {
  const darkRef = useRef<THREE.InstancedMesh>(null!);
  const litRef = useRef<THREE.InstancedMesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const pulseGeo = useRef<THREE.BufferGeometry>(null!);
  const buildings = useMemo(() => makeBuildingMaterial(), []);
  const beam = useBeamTexture();
  const grid = useGridGeometry();

  const city = useMemo(() => {
    const r = seeded(7);
    const clusters: Vec2[] = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      const d = 0.6 + r() * 1.4;
      return [Math.cos(a) * d, Math.sin(a) * d];
    });
    const dark: number[][] = [];
    const lit: { b: number[]; color: string }[] = [];
    for (let i = 0; i < 620; i++) {
      const inCluster = i < 440;
      const c = clusters[i % 7];
      const a = r() * Math.PI * 2;
      const rad = inCluster ? 0.36 * Math.pow(r(), 1.4) : 2.9 * Math.sqrt(r());
      const x = (inCluster ? c[0] : 0) + Math.cos(a) * rad;
      const y = (inCluster ? c[1] : 0) + Math.sin(a) * rad;
      if (Math.hypot(x, y) < 0.16) continue; // keep the plaza at the centre clear for the next layer
      const w = 0.03 + r() * 0.04;
      const h = inCluster ? 0.05 + 0.36 * (1 - rad / 0.36) * r() : 0.02 + 0.06 * r();
      const b = [x, y, w, h];
      if (inCluster && i % 7 === FEATURED && r() < 0.55) lit.push({ b, color: r() < 0.7 ? MINT : WHITE });
      else if (r() < (inCluster ? 0.07 : 0.02)) lit.push({ b, color: r() < 0.5 ? SKY : WHITE });
      else dark.push(b);
    }
    return { dark, lit, clusters };
  }, []);

  // Arcs of light from the featured city to every other one, and around the ring of cities.
  const arcs = useMemo(() => {
    const { clusters } = city;
    const pairs: [number, number][] = clusters.flatMap((_, i) => (i === FEATURED ? [] : [[FEATURED, i] as [number, number]]));
    pairs.push([0, 6], [2, 3], [3, 4], [4, 5]);
    const curves = pairs.map(([a, b]) => {
      const [x1, y1] = clusters[a];
      const [x2, y2] = clusters[b];
      const lift = 0.16 + Math.hypot(x2 - x1, y2 - y1) * 0.2;
      return new THREE.QuadraticBezierCurve3(new THREE.Vector3(x1, y1, 0.04), new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2, lift), new THREE.Vector3(x2, y2, 0.04));
    });
    const positions: number[] = [];
    const colors: number[] = [];
    const from = new THREE.Color(MINT);
    const to = new THREE.Color(SKY);
    const tone = new THREE.Color();
    curves.forEach((curve) => {
      const pts = curve.getPoints(48);
      for (let i = 0; i < pts.length - 1; i++) {
        for (const j of [i, i + 1]) {
          const t = j / 48;
          positions.push(pts[j].x, pts[j].y, pts[j].z);
          tone.copy(from).lerp(to, t).multiplyScalar(0.18 + 0.5 * Math.sin(Math.PI * t));
          colors.push(tone.r, tone.g, tone.b);
        }
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return { curves, geometry };
  }, [city]);

  const pulsePositions = useMemo(() => new Float32Array(arcs.curves.length * PULSES_PER_ARC * 3), [arcs]);
  const beamGeometry = useMemo(() => new THREE.PlaneGeometry(0.1, 0.95).translate(0, 0.475, 0), []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const shade = new THREE.Color();
    city.dark.forEach(([x, y, w, h], i) => {
      darkRef.current.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(w, w, h)));
      darkRef.current.setColorAt(i, shade.setHSL(0.6, 0.35, 0.15 + (i % 5) * 0.03, THREE.SRGBColorSpace));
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

  useFrame((state) => {
    const time = reduced ? 0 : state.clock.elapsedTime;
    arcs.curves.forEach((curve, i) => {
      for (let k = 0; k < PULSES_PER_ARC; k++) {
        curve.getPoint((time * 0.22 + k / PULSES_PER_ARC + i * 0.13) % 1, scratch);
        pulsePositions.set([scratch.x, scratch.y, scratch.z], (i * PULSES_PER_ARC + k) * 3);
      }
    });
    const attr = pulseGeo.current.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) attr.needsUpdate = true;
    // The beacon's ground ring breathes outward. Its opacity is set as the layer fade's base value, which the fade then scales.
    const wave = (time * 0.6) % 1;
    ringRef.current.scale.setScalar(1 + wave * 2.2);
    (ringRef.current.material as THREE.Material).userData.base = { opacity: 0.8 * (1 - wave), depthWrite: false, transparent: true };
  });

  const [fx, fy] = city.clusters[FEATURED];

  return (
    <group rotation-x={TILT}>
      <mesh>
        <circleGeometry args={[3.2, 64]} />
        {/* Additive: a soft glow floor, not a dark patch, while it emerges on the planet surface */}
        <meshBasicMaterial map={disc} color="#1d3a52" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={darkRef} args={[unitBox, buildings, city.dark.length]} />
      <instancedMesh ref={litRef} args={[unitBox, undefined, city.lit.length]}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <lineSegments geometry={arcs.geometry}>
        <lineBasicMaterial vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} color={WHITE} size={0.07} sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {/* Beacon over the featured city */}
      <group position={[fx, fy, 0]}>
        {[0, Math.PI / 2].map((turn) => (
          <mesh key={turn} geometry={beamGeometry} rotation={[Math.PI / 2, turn, 0]}>
            <meshBasicMaterial map={beam} color={MINT} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh ref={ringRef} position={[0, 0, 0.004]}>
          <ringGeometry args={[0.1, 0.112, 64]} />
          <meshBasicMaterial color={MINT} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <Glow map={glow} color={MINT} scale={1.1} opacity={0.55} position={[0, 0, 0.25]} />
        <Label text={WORLD_TAGS.work} dot={MINT} height={0.1} position={[0, 0, 0.98]} anchor="above" />
      </group>
    </group>
  );
};
