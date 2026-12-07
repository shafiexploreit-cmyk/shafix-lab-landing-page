import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MINT, ORBITS, SKY, WHITE } from "../../three/orbits";
import { PlanetCore } from "../../three/planet";
import { WORLD_PLANET_RADIUS } from "../../three/worldFraming";
import { Glow, Label } from "../primitives";
import { seeded } from "../util";

/* 10⁰ The agency: the planet, city lights on the side facing you, and the tech stack in orbit. */

const OrbitDot = ({ tech, radius, speed, phase, color, glow, reduced }: { tech: string; radius: number; speed: number; phase: number; color: string; glow: THREE.Texture; reduced: boolean }) => {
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
      <Label text={tech} variant="plain" color="#b4bfd3" height={0.12} anchor="above" opacity={0.85} />
    </group>
  );
};

/**
 * City lights on the cap that faces the camera. That cap is where the zoom lands, so these lights spread out and
 * become the cities of the next layer. Drawn without depth test: the rippling surface would otherwise swallow them,
 * and seen head-on the ripple only moves them toward you, not across the screen.
 */
const CityLights = ({ glow }: { glow: THREE.Texture }) => {
  const geometry = useMemo(() => {
    const r = seeded(7);
    const positions: number[] = [];
    const colors: number[] = [];
    const tone = new THREE.Color();
    const put = (u: number, v: number, color: string, brightness: number) => {
      const d = Math.hypot(u, v);
      if (d > 0.72) return;
      const z = Math.sqrt(1 - d * d);
      positions.push(u * 1.012, v * 1.012, z * 1.012);
      tone.set(color).multiplyScalar(brightness * (1 - d / 0.72));
      colors.push(tone.r, tone.g, tone.b);
    };
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + 0.4;
      const d = 0.12 + r() * 0.3;
      const [cu, cv] = [Math.cos(a) * d, Math.sin(a) * d];
      const count = k === 1 ? 60 : 30; // the Rahbar Pro cluster burns brightest
      for (let i = 0; i < count; i++) {
        const spread = 0.055 * Math.pow(r(), 1.3);
        const b = r() * Math.PI * 2;
        put(cu + Math.cos(b) * spread, cv + Math.sin(b) * spread, k === 1 ? MINT : r() < 0.5 ? WHITE : SKY, 0.7 + r() * 0.3);
      }
    }
    for (let i = 0; i < 140; i++) {
      const b = r() * Math.PI * 2;
      const d = 0.7 * Math.sqrt(r());
      put(Math.cos(b) * d, Math.sin(b) * d, r() < 0.6 ? WHITE : SKY, 0.35 + r() * 0.3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        map={glow}
        vertexColors
        size={0.05}
        sizeAttenuation
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        depthTest={false}
      />
    </points>
  );
};

/** The planet's front surface touches the origin, so zooming in lands you on its surface. */
export const PlanetLayer = ({ glow, reduced }: { glow: THREE.Texture; reduced: boolean }) => (
  <group position={[0, 0, -WORLD_PLANET_RADIUS]} scale={WORLD_PLANET_RADIUS}>
    <PlanetCore reduced={reduced} glow={glow} />
    <CityLights glow={glow} />
    {ORBITS.map((orbit, oi) => (
      <group key={oi} rotation={orbit.tilt}>
        <mesh>
          <torusGeometry args={[orbit.radius, 0.011, 8, 160]} />
          <meshBasicMaterial color={WHITE} transparent opacity={0.16} depthWrite={false} />
        </mesh>
        {orbit.satellites.map((s, ni) => (
          <OrbitDot
            key={s.tech}
            tech={s.tech}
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
