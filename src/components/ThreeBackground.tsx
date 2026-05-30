import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { Float, Text } from "@react-three/drei";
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

// Spread positions across the right half of the scene
const positions: [number, number, number][] = [
  [ 6,  4,  0], [ 9, -1,  -2], [12,  3, -1],
  [ 7, -4,  1], [10,  1,   2], [14, -2,  0],
  [ 5,  2, -3], [11, -3,   1], [ 8,  5, -1],
  [13,  0,  2], [ 6, -2,   3], [10,  4,  -2],
];

interface IconProps {
  label: string;
  color: string;
  position: [number, number, number];
  floatSpeed: number;
  floatIntensity: number;
}

const TechIcon = ({ label, color, position, floatSpeed, floatIntensity }: IconProps) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const scaleTarget = useRef(1);
  const bounceVel = useRef(0);
  const currentScale = useRef(1);

  useFrame((_, delta) => {
    const target = hovered ? 1.25 : 1;
    scaleTarget.current = target;

    if (clicked) {
      bounceVel.current = 4;
      setClicked(false);
    }

    // Spring physics for bounce
    bounceVel.current -= bounceVel.current * 8 * delta;
    currentScale.current += (scaleTarget.current - currentScale.current) * 10 * delta;
    const bounce = 1 + Math.abs(Math.sin(bounceVel.current)) * 0.3;

    if (meshRef.current) {
      const s = currentScale.current * bounce;
      meshRef.current.scale.setScalar(s);
    }
  });

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; };
  const onPointerOut  = () => { setHovered(false); document.body.style.cursor = "default"; };
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setClicked(true); bounceVel.current = 5; };

  return (
    <Float speed={floatSpeed} floatIntensity={floatIntensity} rotationIntensity={0.3}>
      <group position={position}>
        {/* Glowing box */}
        <mesh
          ref={meshRef}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
          onPointerDown={onPointerDown}
        >
          <boxGeometry args={[1.6, 1.6, 0.2]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 0.8 : 0.3}
            transparent
            opacity={hovered ? 0.95 : 0.75}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>

        {/* Label */}
        <Text
          position={[0, 0, 0.15]}
          fontSize={label.length > 7 ? 0.22 : 0.28}
          color={hovered ? "#ffffff" : color}
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjOVmtLg.woff2"
        >
          {label}
        </Text>
      </group>
    </Float>
  );
};

const ParticleDust = () => {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(800 * 3);
    for (let i = 0; i < 800; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#64f0c8" size={0.04} transparent opacity={0.3} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const ThreeBackground = () => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 22], fov: 60 }}
        style={{ background: "transparent" }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.2} color="#64f0c8" />
        <pointLight position={[-10, -5, 5]} intensity={0.6} color="#3178C6" />

        <ParticleDust />

        {techs.map((tech, i) => (
          <TechIcon
            key={tech.label}
            label={tech.label}
            color={tech.color}
            position={positions[i]}
            floatSpeed={0.8 + Math.random() * 0.8}
            floatIntensity={0.4 + Math.random() * 0.6}
          />
        ))}
      </Canvas>
    </div>
  );
};

export default ThreeBackground;
