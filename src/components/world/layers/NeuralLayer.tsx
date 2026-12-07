import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, SKY, VIOLET, WHITE } from "../../three/orbits";
import { WORLD_TAGS } from "../content";
import { Glow, Label } from "../primitives";
import { type Vec3, seeded } from "../util";

/* 10⁻⁴ The AI layer: a neural mesh. Signals with trails hop node to node; hubs do the heavy lifting, a person decides. */

const NODES = 180;
const PULSES = 46;
const TRAIL = 4; // points per pulse: the head and three fading echoes
const TRAIL_GAP = 0.07;
const HUBS: Vec3[] = [
  [-1.55, 0.95, 0.3],
  [1.45, 1.05, -0.4],
  [1.65, -0.85, 0.45],
  [-1.35, -1.1, -0.3],
];

export const NeuralLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => {
  const sway = useRef<THREE.Group>(null!);
  const pulseGeo = useRef<THREE.BufferGeometry>(null!);

  const net = useMemo(() => {
    const r = seeded(23);
    // Node 0 is the person at the centre, nodes 1-4 are the hubs.
    const nodes: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0), ...HUBS.map((h) => new THREE.Vector3(...h))];
    while (nodes.length < NODES) {
      const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
      if (v.length() > 1) continue;
      v.multiplyScalar(2.8);
      v.z *= 0.6;
      if (v.length() < 0.25) continue;
      nodes.push(v);
    }

    const neighbours: number[][] = nodes.map(() => []);
    const edges: [number, number][] = [];
    const link = (a: number, b: number) => {
      if (a === b || neighbours[a].includes(b)) return;
      neighbours[a].push(b);
      neighbours[b].push(a);
      edges.push([a, b]);
    };
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => [j, a.distanceToSquared(b)] as const)
        .sort((x, y) => x[1] - y[1])
        .slice(1, i === 0 ? 7 : i <= HUBS.length ? 8 : 3)
        .forEach(([j]) => link(i, j));
    });

    // Colour drifts mint → sky → violet across the mesh; edges dim toward the edge of the mesh.
    const tone = new THREE.Color();
    const mint = new THREE.Color(MINT);
    const sky = new THREE.Color(SKY);
    const violet = new THREE.Color(VIOLET);
    const colorAt = (v: THREE.Vector3, out: THREE.Color) => {
      const t = THREE.MathUtils.clamp((v.x + v.y * 0.4 + 2.8) / 5.6, 0, 1);
      return t < 0.5 ? out.copy(mint).lerp(sky, t * 2) : out.copy(sky).lerp(violet, (t - 0.5) * 2);
    };
    const nodeColors = nodes.flatMap((v) => colorAt(v, tone).toArray());
    const edgePositions: number[] = [];
    const edgeColors: number[] = [];
    edges.forEach(([a, b]) => {
      for (const v of [nodes[a], nodes[b]]) {
        edgePositions.push(v.x, v.y, v.z);
        colorAt(v, tone).multiplyScalar(0.12 + 0.5 * Math.max(0, 1 - v.length() / 3));
        edgeColors.push(tone.r, tone.g, tone.b);
      }
    });

    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
    nodeGeo.setAttribute("color", new THREE.Float32BufferAttribute(nodeColors, 3));
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
    edgeGeo.setAttribute("color", new THREE.Float32BufferAttribute(edgeColors, 3));

    // Each pulse walks the graph: on arriving at a node it carries on along another of that node's links.
    const pulses = Array.from({ length: PULSES }, () => {
      const from = Math.floor(r() * nodes.length);
      return { from, to: neighbours[from][0], prev: from, t: r(), speed: 0.5 + r() * 0.7 };
    });
    return { nodes, neighbours, nodeGeo, edgeGeo, pulses };
  }, []);

  const pulsePositions = useMemo(() => new Float32Array(PULSES * TRAIL * 3), []);
  const pulseColors = useMemo(() => {
    const colors = new Float32Array(PULSES * TRAIL * 3);
    for (let i = 0; i < PULSES * TRAIL; i++) colors.fill([1, 0.6, 0.32, 0.14][i % TRAIL], i * 3, i * 3 + 3);
    return colors;
  }, []);

  useFrame((state, delta) => {
    const time = reduced ? 0 : state.clock.elapsedTime;
    sway.current.rotation.y = Math.sin(time * 0.08) * 0.45;
    sway.current.rotation.x = Math.sin(time * 0.05) * 0.12;
    const dt = reduced ? 0 : Math.min(delta, 0.05);
    net.pulses.forEach((p, i) => {
      p.t += p.speed * dt;
      if (p.t >= 1) {
        const options = net.neighbours[p.to].filter((n) => n !== p.from);
        p.prev = p.from;
        p.from = p.to;
        p.to = options.length ? options[Math.floor(Math.random() * options.length)] : p.prev;
        p.t -= 1;
      }
      const A = net.nodes[p.from];
      const B = net.nodes[p.to];
      for (let k = 0; k < TRAIL; k++) {
        const t = Math.max(0, p.t - k * TRAIL_GAP);
        pulsePositions.set([A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t, A.z + (B.z - A.z) * t], (i * TRAIL + k) * 3);
      }
    });
    const attr = pulseGeo.current.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) attr.needsUpdate = true;
  });

  return (
    <group ref={sway}>
      <lineSegments geometry={net.edgeGeo}>
        <lineBasicMaterial vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points geometry={net.nodeGeo}>
        <pointsMaterial map={glow} vertexColors size={0.12} sizeAttenuation transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[pulseColors, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} vertexColors size={0.09} sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {HUBS.map((position, i) => (
        <group key={i} position={position}>
          <mesh>
            <icosahedronGeometry args={[0.055, 1]} />
            <meshBasicMaterial color={i % 2 ? SKY : MINT} wireframe toneMapped={false} />
          </mesh>
          <Glow map={glow} color={i % 2 ? SKY : MINT} scale={0.55} opacity={0.8} />
          <Label text={WORLD_TAGS.ai[i]} height={0.1} anchor="above" position={[0, 0.04, 0]} dot={i % 2 ? SKY : MINT} />
        </group>
      ))}

      {/* The person at the centre: every signal passes through a human decision */}
      <mesh>
        <sphereGeometry args={[0.05, 20, 20]} />
        <meshBasicMaterial color={WHITE} toneMapped={false} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.1, 0.003, 6, 64]} />
        <meshBasicMaterial color={WHITE} transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <Glow map={glow} color={WHITE} scale={0.5} opacity={0.9} />
      <Label text={WORLD_TAGS.human} variant="serif" color="#ffffff" height={0.13} anchor="above" position={[0, 0.08, 0]} />
    </group>
  );
};
