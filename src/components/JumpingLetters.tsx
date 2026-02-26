import { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text3D, Center, Float } from '@react-three/drei';
import * as THREE from 'three';

const fontUrl = '/fonts/helvetiker_bold.typeface.json';

const Letter = ({ char, position, color = "#5ce1e6" }: { char: string; position: [number, number, number]; color?: string }) => {
  const mesh = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  const initialY = 0; // Relative to parent

  // Animation state
  const velocity = useRef(0);
  const gravity = -25; // Adjusted for speed
  const jumpStrength = 10;

  useFrame((state, delta) => {
    if (!mesh.current) return;

    if (active) {
      // Apply gravity
      velocity.current += gravity * delta;
      mesh.current.position.y += velocity.current * delta;

      // Rotate while jumping
      mesh.current.rotation.x += delta * 5;
      mesh.current.rotation.y += delta * 5;

      // Check for landing
      if (mesh.current.position.y <= initialY) {
        mesh.current.position.y = initialY;
        velocity.current = 0;
        // Snap to original rotation
        mesh.current.rotation.x = 0;
        mesh.current.rotation.y = 0;
        setActive(false);
      }
    } else if (hovered && !active) {
        // Trigger jump
        setActive(true);
        velocity.current = jumpStrength;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <Text3D
            ref={mesh}
            font={fontUrl}
            size={0.8}
            height={0.2}
            curveSegments={12}
            bevelEnabled
            bevelThickness={0.02}
            bevelSize={0.02}
            bevelOffset={0}
            bevelSegments={5}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
        >
            {char}
            <meshStandardMaterial color={hovered ? "#ffffff" : color} roughness={0.3} metalness={0.8} />
        </Text3D>
      </Float>
    </group>
  );
};

const JumpingLetters = () => {
    const words = "SHAFIX";
    const letters = words.split("");

    return (
        <div className="w-full h-full min-h-[400px]">
            <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
                <Suspense fallback={null}>
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} />
                    <spotLight position={[-10, 10, -10]} angle={0.3} penumbra={1} />
                    <Center>
                        <group>
                            {letters.map((char, index) => (
                                <Letter
                                    key={index}
                                    char={char}
                                    position={[(index - (letters.length - 1) / 2) * 1.2, 0, 0]}
                                />
                            ))}
                        </group>
                    </Center>
                </Suspense>
            </Canvas>
        </div>
    );
};

export default JumpingLetters;
