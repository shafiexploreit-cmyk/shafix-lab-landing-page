import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, SKY, VIOLET, WHITE } from "../../three/orbits";
import { WORLD_TAGS } from "../content";
import { Glow, Label } from "../primitives";
import { seeded, smoothstep } from "../util";

/* 10⁻⁵ Our DNA: a chrome double helix. Three base pairs light up, each carrying one of our values. */

const PAIRS = 57;
const STEP = 0.16;
const HELIX_R = 0.34;
const TWIST = 2.2; // radians per unit of height
const MIDDLE = (PAIRS - 1) / 2; // this pair sits at y = 0, straight through the origin, where the next layer opens
const VALUE_PAIRS = [MIDDLE + 5, MIDDLE - 2, MIDDLE - 8];
const unitRung = new THREE.CylinderGeometry(1, 1, 1, 8);
const pairY = (i: number) => (i - MIDDLE) * STEP;

/** One backbone of the helix, tapered to nothing at both ends. */
const makeStrand = (phase: number) => {
  const half = MIDDLE * STEP + 0.3;
  const points: THREE.Vector3[] = [];
  for (let y = -half; y <= half; y += 0.04) {
    const a = y * TWIST + phase;
    points.push(new THREE.Vector3(Math.cos(a) * HELIX_R, y, Math.sin(a) * HELIX_R));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tubular = 720;
  const radial = 10;
  const tube = new THREE.TubeGeometry(curve, tubular, 0.026, radial, false);
  const position = tube.getAttribute("position") as THREE.BufferAttribute;
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const taper = Math.max(0.05, smoothstep(0, 0.14, t) * smoothstep(1, 0.86, t));
    curve.getPointAt(t, centre);
    for (let j = 0; j <= radial; j++) {
      const index = i * (radial + 1) + j;
      v.fromBufferAttribute(position, index).sub(centre).multiplyScalar(taper).add(centre);
      position.setXYZ(index, v.x, v.y, v.z);
    }
  }
  return tube;
};

export const DnaLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const twist = useRef<THREE.Group>(null!);
  const beads = useRef<THREE.InstancedMesh>(null!);
  const rungs = useRef<THREE.InstancedMesh>(null!);
  const strands = useMemo(() => [makeStrand(0), makeStrand(Math.PI)], []);

  const leaders = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(VALUE_PAIRS.flatMap((p, i) => [(i % 2 ? -1 : 1) * 0.06, pairY(p), 0, (i % 2 ? -1 : 1) * 0.6, pairY(p), 0]), 3)
    );
    return g;
  }, []);

  useLayoutEffect(() => {
    const r = seeded(31);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    const bases: [string, string][] = [
      [MINT, VIOLET],
      [SKY, WHITE],
    ];
    for (let i = 0; i < PAIRS; i++) {
      const y = pairY(i);
      const a = y * TWIST;
      const A = new THREE.Vector3(Math.cos(a) * HELIX_R, y, Math.sin(a) * HELIX_R);
      const B = new THREE.Vector3(-A.x, y, -A.z);
      const centre = new THREE.Vector3(0, y, 0);
      const pair = bases[r() < 0.5 ? 0 : 1];
      const [ca, cb] = r() < 0.5 ? pair : [pair[1], pair[0]];
      const isValue = VALUE_PAIRS.includes(i);
      const thickness = isValue ? 0.02 : 0.011;
      // Each rung is two halves, one base each, meeting on the axis.
      [A, B].forEach((end, k) => {
        const q = new THREE.Quaternion().setFromUnitVectors(up, centre.clone().sub(end).normalize());
        const mid = end.clone().add(centre).multiplyScalar(0.5);
        rungs.current.setMatrixAt(i * 2 + k, m.compose(mid, q, new THREE.Vector3(thickness, HELIX_R, thickness)));
        rungs.current.setColorAt(i * 2 + k, c.set(isValue ? WHITE : k ? cb : ca));
        beads.current.setMatrixAt(i * 2 + k, m.makeTranslation(end.x, end.y, end.z));
        beads.current.setColorAt(i * 2 + k, c.set(k ? cb : ca));
      });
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
        {strands.map((geometry, i) => (
          <mesh key={i} geometry={geometry}>
            <meshPhysicalMaterial
              color={i ? "#a9d4ff" : "#a8f5df"}
              emissive={i ? "#10264a" : "#0d3b31"}
              emissiveIntensity={0.5}
              metalness={0.75}
              roughness={0.22}
              clearcoat={1}
              iridescence={0.6}
              envMapIntensity={1.8}
            />
          </mesh>
        ))}
        <instancedMesh ref={beads} args={[undefined, undefined, PAIRS * 2]}>
          <sphereGeometry args={[0.034, 14, 14]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={rungs} args={[unitRung, undefined, PAIRS * 2]}>
          <meshBasicMaterial toneMapped={false} transparent opacity={0.8} />
        </instancedMesh>
      </group>

      {/* The values stay put while the helix turns: every rung crosses the axis at its own height. */}
      {VALUE_PAIRS.map((p) => (
        <Glow key={p} map={glow} color={WHITE} scale={0.32} opacity={0.75} position={[0, pairY(p), 0]} />
      ))}
      <lineSegments geometry={leaders}>
        <lineBasicMaterial color={WHITE} transparent opacity={0.35} depthWrite={false} />
      </lineSegments>
      {VALUE_PAIRS.map((p, i) => (
        <Label
          key={p}
          text={WORLD_TAGS.values[i]}
          dot={MINT}
          height={0.11}
          position={[(i % 2 ? -1 : 1) * 0.62, pairY(p), 0]}
          anchor={i % 2 ? "left" : "right"}
        />
      ))}
    </group>
  );
};
