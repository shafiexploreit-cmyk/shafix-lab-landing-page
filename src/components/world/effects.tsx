import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { MINT } from "../three/orbits";
import { type DepthRef, seeded, smoothstep } from "./util";

/* Effects that run through every layer and sell the shrinking between them. */

export const StarField = ({ depth, reduced }: { depth: DepthRef; reduced: boolean }) => {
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

const DUST = 260;

const dustVertex = /* glsl */ `
  attribute vec3 aColor;
  uniform float uSize;
  uniform float uScale;
  uniform float uMax;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // Perspective size, capped so a mote drifting past the lens stays a soft blur, not a wall.
    gl_PointSize = clamp(uSize * uScale / -mv.z, 0.0, uMax);
    vColor = aColor;
  }
`;

const dustFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor, a * a * uOpacity);
  }
`;

/**
 * Micro dust that exists at every scale. Three copies sit one power of ten apart and grow with the zoom; as the fractional
 * depth wraps from 1 to 0 each copy hands over to the next, so the dust streams past forever without a seam.
 * It brightens while you are moving, which is what makes a step feel like shrinking rather than a cross-fade.
 */
export const ZoomDust = ({ depth, target }: { depth: DepthRef; target: DepthRef }) => {
  const { gl, size } = useThree();
  const copies = useRef<(THREE.Points | null)[]>([]);

  const geometry = useMemo(() => {
    const r = seeded(97);
    const positions: number[] = [];
    const colors: number[] = [];
    const tone = new THREE.Color();
    for (let i = 0; i < DUST; i++) {
      const dir = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
      if (dir.lengthSq() < 0.01) continue;
      dir.normalize().multiplyScalar(0.25 * Math.pow(10, r())); // log-uniform: as dense at every scale
      dir.z *= 0.7;
      positions.push(dir.x, dir.y, dir.z);
      tone.set(r() < 0.25 ? MINT : "#dfe7f5").multiplyScalar(0.35 + r() * 0.65);
      colors.push(tone.r, tone.g, tone.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);

  const materials = useMemo(
    () =>
      [0, 1, 2].map(
        () =>
          new THREE.ShaderMaterial({
            uniforms: { uSize: { value: 0.035 }, uScale: { value: 1 }, uMax: { value: 24 }, uOpacity: { value: 0 } },
            vertexShader: dustVertex,
            fragmentShader: dustFragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
      ),
    []
  );

  useFrame(() => {
    const d = depth.current;
    const f = d - Math.floor(d);
    const moving = Math.min(1, Math.abs(target.current - d) * 2.5);
    const ratio = gl.getPixelRatio();
    copies.current.forEach((points, k) => {
      if (!points) return;
      const level = f + 1 - k; // log10 of this copy's scale: 2 (rushing past) down to -1 (far below)
      points.scale.setScalar(Math.pow(10, level));
      const u = materials[k].uniforms;
      u.uScale.value = (size.height * ratio) / 2;
      u.uMax.value = 26 * ratio;
      u.uOpacity.value = smoothstep(-1, -0.3, level) * (1 - smoothstep(0.9, 1.8, level)) * (0.25 + 0.65 * moving);
    });
  });

  return (
    <>
      {materials.map((material, k) => (
        <points
          key={k}
          ref={(el) => {
            copies.current[k] = el;
          }}
          geometry={geometry}
          material={material}
        />
      ))}
    </>
  );
};

/** A soft flash at the focus halfway through each step: the moment you pass through into the next scale. */
export const PassGlow = ({ depth, glow }: { depth: DepthRef; glow: THREE.Texture }) => {
  const material = useRef<THREE.SpriteMaterial>(null!);
  useFrame(() => {
    const f = depth.current - Math.floor(depth.current);
    material.current.opacity = 0.32 * Math.pow(Math.sin(Math.PI * f), 2);
  });
  return (
    <sprite scale={2.8}>
      <spriteMaterial ref={material} map={glow} color={MINT} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} />
    </sprite>
  );
};
