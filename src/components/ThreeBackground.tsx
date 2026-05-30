import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { Float, Html } from "@react-three/drei";
import * as THREE from "three";

const techs = [
  { label: "React",      color: "#61DAFB" },
  { label: "Flutter",    color: "#54C5F8" },
  { label: "Laravel",    color: "#FF2D20" },
  { label: "TypeScript", color: "#3178C6" },
  { label: "Python",     color: "#FFD43B" },
  { label: "Docker",     color: "#2496ED" },
  { label: "AWS",        color: "#FF9900" },
  { label: "Figma",      color: "#A259FF" },
  { label: "Node.js",    color: "#68A063" },
  { label: "Kotlin",     color: "#7F52FF" },
  { label: "Next.js",    color: "#ffffff" },
  { label: "PostgreSQL", color: "#336791" },
];

const positions: [number, number, number][] = [
  [ 4,  3,  0], [ 7,  0, -1], [ 5, -3,  1],
  [ 9,  2,  0], [ 3,  0, -2], [ 8, -2,  1],
  [ 6,  4, -1], [10,  1,  0], [ 4, -1,  2],
  [ 7,  3,  1], [ 9, -1, -1], [ 5,  1,  0],
];

const TechIcon = ({ label, color, position, floatSpeed, floatIntensity }: {
  label: string; color: string; position: [number, number, number];
  floatSpeed: number; floatIntensity: number;
}) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const bounceVel = useRef(0);
  const scale = useRef(1);

  useFrame((_, delta) => {
    const target = hovered ? 1.3 : 1;
    scale.current += (target - scale.current) * 10 * delta;
    bounceVel.current *= 1 - 6 * delta;
    const s = scale.current + Math.abs(Math.sin(bounceVel.current)) * 0.25;
    if (meshRef.current) meshRef.current.scale.setScalar(s);
  });

  const onOver  = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true);  document.body.style.cursor = "pointer"; };
  const onOut   = () => { setHovered(false); document.body.style.cursor = "default"; };
  const onClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); bounceVel.current = 5; };

  return (
    <Float speed={floatSpeed} floatIntensity={floatIntensity} rotationIntensity={0.2}>
      <mesh ref={meshRef} position={position} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <boxGeometry args={[1.8, 1.8, 0.25]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 1.0 : 0.4}
          transparent
          opacity={hovered ? 1 : 0.8}
          roughness={0.15}
          metalness={0.7}
        />
        <Html
          center
          distanceFactor={8}
          style={{ pointerEvents: "none", userSelect: "none" }}
        >
          <div style={{
            fontFamily: "monospace",
            fontSize: "13px",
            fontWeight: 700,
            color: hovered ? "#fff" : color,
            textShadow: `0 0 8px ${color}`,
            whiteSpace: "nowrap",
            transition: "color 0.2s",
          }}>
            {label}
          </div>
        </Html>
      </mesh>
    </Float>
  );
};

const Dust = () => {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      arr[i * 3]     = (Math.random() - 0.3) * 30;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 15;
    }
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.015; });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#64f0c8" size={0.05} transparent opacity={0.25} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const ThreeBackground = () => (
  <div className="absolute inset-0 z-0">
    <Canvas camera={{ position: [0, 0, 18], fov: 65 }} style={{ background: "transparent" }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[8, 8, 8]}   intensity={1.5} color="#64f0c8" />
      <pointLight position={[-5, -5, 5]} intensity={0.8} color="#3178C6" />
      <Dust />
      {techs.map((t, i) => (
        <TechIcon
          key={t.label}
          label={t.label}
          color={t.color}
          position={positions[i]}
          floatSpeed={0.6 + (i % 4) * 0.3}
          floatIntensity={0.3 + (i % 3) * 0.2}
        />
      ))}
    </Canvas>
  </div>
);

export default ThreeBackground;
