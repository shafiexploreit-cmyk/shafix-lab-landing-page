import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, SKY, WHITE } from "../../three/orbits";
import { WORLD_TAGS } from "../content";
import { Glow, Label } from "../primitives";
import { TILT, type Vec2, edgeFade, makeBuildingMaterial, seeded } from "../util";

/* 10⁻² The process: city blocks and traffic, with the glowing route from Research to Launch running through them. */

const WAYPOINTS: Vec2[] = [
  [-2.2, -1.1], // Research
  [-1.1, 0.55], // Design
  [0, 0], // Build: the crew is at work here, so the next layer opens at this junction
  [1.15, -0.6], // QA
  [2.25, 0.75], // Launch
];

const ROADS = 12; // road lines each side of the centre
const SPACING = 0.25;
const REACH = 3;
const CARS = 80;
const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5);

export const StreetsLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const dots = useRef<THREE.Group>(null!);
  const blocksRef = useRef<THREE.InstancedMesh>(null!);
  const carGeo = useRef<THREE.BufferGeometry>(null!);
  const buildings = useMemo(() => makeBuildingMaterial({ lit: 0.1, glow: 0.8 }), []);

  const town = useMemo(() => {
    const r = seeded(11);
    const lanesX = Array.from({ length: ROADS * 2 + 1 }, (_, i) => (i - ROADS) * SPACING + (r() - 0.5) * 0.08);
    const lanesY = Array.from({ length: ROADS * 2 + 1 }, (_, i) => (i - ROADS) * SPACING + (r() - 0.5) * 0.08);

    // Roads: short segments so their colour can fade to black toward the edge (additive blending hides black).
    const positions: number[] = [];
    const colors: number[] = [];
    const tone = new THREE.Color();
    const add = (x1: number, y1: number, x2: number, y2: number, avenue: boolean) => {
      for (const [x, y] of [[x1, y1], [x2, y2]]) {
        const f = edgeFade(x, y, REACH);
        tone.set(avenue ? "#3a5f8c" : "#22395a").multiplyScalar(f);
        positions.push(x, y, 0.002);
        colors.push(tone.r, tone.g, tone.b);
      }
    };
    lanesX.forEach((x, i) => {
      for (let s = -REACH; s < REACH; s += 0.2) add(x, s, x, s + 0.2, i % 4 === 0);
    });
    lanesY.forEach((y, i) => {
      for (let s = -REACH; s < REACH; s += 0.2) add(s, y, s + 0.2, y, i % 4 === 0);
    });
    const roads = new THREE.BufferGeometry();
    roads.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    roads.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    const curve = new THREE.CatmullRomCurve3(WAYPOINTS.map(([x, y]) => new THREE.Vector3(x, y, 0.012)));
    const route = curve.getSpacedPoints(240);
    const nearRoute = (x: number, y: number) => route.some((p) => Math.hypot(p.x - x, p.y - y) < 0.13);

    // Blocks between the roads: one to four low buildings per block, kept off the route and the central junction.
    const blocks: number[][] = [];
    for (let i = 0; i < lanesX.length - 1; i++) {
      for (let j = 0; j < lanesY.length - 1; j++) {
        const [x0, x1, y0, y1] = [lanesX[i] + 0.035, lanesX[i + 1] - 0.035, lanesY[j] + 0.035, lanesY[j + 1] - 0.035];
        const split = r() < 0.55 ? 2 : 1;
        for (let a = 0; a < split; a++) {
          for (let b = 0; b < split; b++) {
            if (r() < 0.28) continue;
            const w = (x1 - x0) / split;
            const d = (y1 - y0) / split;
            const cx = x0 + w * (a + 0.5);
            const cy = y0 + d * (b + 0.5);
            const dist = Math.hypot(cx, cy);
            if (dist > 2.7 || dist < 0.22 || nearRoute(cx, cy)) continue;
            const h = (0.025 + r() * 0.1) * (1 - dist / 3.4);
            blocks.push([cx, cy, w - 0.016, d - 0.016, h]);
          }
        }
      }
    }

    const cars = Array.from({ length: CARS }, () => {
      const horizontal = r() < 0.5;
      const lane = Math.floor(r() * lanesX.length);
      const speed = (0.12 + r() * 0.22) * (r() < 0.5 ? -1 : 1);
      return { horizontal, lane, speed, s: (r() * 2 - 1) * REACH, color: new THREE.Color(speed > 0 ? WHITE : SKY) };
    });

    return { lanesX, lanesY, roads, curve, blocks, cars };
  }, []);

  const tube = useMemo(() => new THREE.TubeGeometry(town.curve, 240, 0.015, 6), [town]);
  const carPositions = useMemo(() => new Float32Array(CARS * 3), []);
  const carColors = useMemo(() => new Float32Array(CARS * 3), []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const shade = new THREE.Color();
    town.blocks.forEach(([x, y, w, d, h], i) => {
      blocksRef.current.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(w, d, h)));
      blocksRef.current.setColorAt(i, shade.setHSL(0.6, 0.32, 0.13 + (i % 4) * 0.03, THREE.SRGBColorSpace));
    });
    blocksRef.current.instanceMatrix.needsUpdate = true;
    if (blocksRef.current.instanceColor) blocksRef.current.instanceColor.needsUpdate = true;
  }, [town]);

  useFrame((state, delta) => {
    const dt = reduced ? 0 : Math.min(delta, 0.05);
    const t = reduced ? 0 : state.clock.elapsedTime * 0.06;
    dots.current.children.forEach((dot, i, all) => {
      dot.position.copy(town.curve.getPointAt((t + i / all.length) % 1));
    });
    town.cars.forEach((car, i) => {
      car.s += car.speed * dt;
      if (car.s > REACH) car.s -= REACH * 2;
      if (car.s < -REACH) car.s += REACH * 2;
      const x = car.horizontal ? car.s : town.lanesX[car.lane];
      const y = car.horizontal ? town.lanesY[car.lane] : car.s;
      const f = edgeFade(x, y, 2.8);
      carPositions.set([x, y, 0.006], i * 3);
      carColors.set([car.color.r * f, car.color.g * f, car.color.b * f], i * 3);
    });
    const geo = carGeo.current;
    for (const name of ["position", "color"]) {
      const attr = geo.getAttribute(name) as THREE.BufferAttribute | undefined;
      if (attr) attr.needsUpdate = true;
    }
  });

  return (
    <group rotation-x={TILT}>
      <lineSegments geometry={town.roads}>
        <lineBasicMaterial vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={blocksRef} args={[unitBox, buildings, town.blocks.length]} />
      <points>
        <bufferGeometry ref={carGeo}>
          <bufferAttribute attach="attributes-position" args={[carPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[carColors, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} vertexColors size={0.045} sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      <mesh geometry={tube}>
        <meshBasicMaterial color={MINT} toneMapped={false} transparent opacity={0.95} />
      </mesh>
      {WAYPOINTS.map(([x, y], i) => (
        <group key={i} position={[x, y, 0.02]}>
          <mesh>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshBasicMaterial color={WHITE} toneMapped={false} />
          </mesh>
          <Glow map={glow} color={MINT} scale={0.55} opacity={0.75} />
          <Label
            text={`0${i + 1} ${WORLD_TAGS.process[i]}`}
            dot={i === 2 ? MINT : undefined}
            height={0.1}
            anchor="above"
            position={[0, 0, 0.05]}
          />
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
