import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function ParticleField() {
  const ref = useRef<THREE.Points>(null);

  const count = 2000;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Create particles in a sphere distribution
      const r = 2 + Math.random() * 2; // radius between 2 and 4
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((state, delta) => {
    if (ref.current) {
      // Rotate the entire field slowly
      ref.current.rotation.x -= delta / 20;
      ref.current.rotation.y -= delta / 25;

      // Optional: Add subtle mouse interaction
      // state.pointer.x and y are normalized -1 to 1
      const x = state.pointer.x * 0.2;
      const y = state.pointer.y * 0.2;
      ref.current.rotation.x += (y - ref.current.rotation.x) * delta * 0.2;
      ref.current.rotation.y += (x - ref.current.rotation.y) * delta * 0.2;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="hsl(166, 100%, 70%)"
          size={0.003}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
    </group>
  );
}

const ThreeBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" style={{ background: 'transparent' }}>
      <Canvas
        camera={{ position: [0, 0, 1] }}
        // Set event source to body to capture mouse movement even though canvas is pointer-events-none
        eventSource={document.body}
        eventPrefix="client"
      >
        <ParticleField />
      </Canvas>
    </div>
  );
};

export default ThreeBackground;
