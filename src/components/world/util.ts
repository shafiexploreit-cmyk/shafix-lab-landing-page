import { type MutableRefObject, useEffect, useMemo, useState } from "react";
import * as THREE from "three";

export type DepthRef = MutableRefObject<number>;
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Seeded random, so layouts are identical on every visit. */
export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Ground-plane layers are tilted back so you look across them, not straight down. Their "up" is +z. */
export const TILT = -0.95;

const canvasTexture = (canvas: HTMLCanvasElement) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/** Soft disc used to fade layer floors out at the edges. */
export const useDiscTexture = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return canvasTexture(canvas);
  }, []);

/** Light-beam fade: bright at the bottom (v = 0), clear at the top, soft at both sides. */
export const useBeamTexture = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const up = ctx.createLinearGradient(0, 128, 0, 0);
    up.addColorStop(0, "rgba(255,255,255,1)");
    up.addColorStop(0.25, "rgba(255,255,255,0.5)");
    up.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = up;
    ctx.fillRect(0, 0, 32, 128);
    const across = ctx.createLinearGradient(0, 0, 32, 0);
    across.addColorStop(0, "rgba(255,255,255,0)");
    across.addColorStop(0.5, "rgba(255,255,255,1)");
    across.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = across;
    ctx.fillRect(0, 0, 32, 128);
    return canvasTexture(canvas);
  }, []);

/** A small holographic screen: frame, header dot and a few bars. Tinted by the material colour. */
export const useScreenTexture = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 112;
    const ctx = canvas.getContext("2d")!;
    const fill = ctx.createLinearGradient(0, 0, 0, 112);
    fill.addColorStop(0, "rgba(255,255,255,0.32)");
    fill.addColorStop(1, "rgba(255,255,255,0.06)");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(4, 4, 152, 104, 12);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(22, 22, 6, 0, Math.PI * 2);
    ctx.fill();
    [96, 64, 112, 48].forEach((w, i) => ctx.fillRect(18, 44 + i * 15, w, 6));
    return canvasTexture(canvas);
  }, []);

/* ------------------------------------------------------------------------------------------------ */
/* Text labels, drawn to a canvas in the site's own fonts and shown as sprites inside the scene      */
/* ------------------------------------------------------------------------------------------------ */

/** Material name that marks a label, so the layer fade can take words away before the geometry. */
export const LABEL_MATERIAL = "label";

/** tag: mono caps in a glass pill. plain: mono caps, no pill. serif: Instrument Serif italic, like the site's accents. */
export type LabelVariant = "tag" | "plain" | "serif";

const LABEL_PX = 48;

const labelFont = (variant: LabelVariant) =>
  variant === "serif"
    ? `italic 400 ${LABEL_PX * 1.35}px "Instrument Serif", Georgia, serif`
    : `500 ${LABEL_PX}px "Geist Mono", ui-monospace, monospace`;

const drawLabel = (text: string, variant: LabelVariant, color: string, dot?: string) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = labelFont(variant);
  const chars = [...(variant === "serif" ? text : text.toUpperCase())];
  const spacing = variant === "serif" ? 0 : LABEL_PX * 0.16;
  ctx.font = font;
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const textWidth = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, chars.length - 1);
  const height = LABEL_PX * 2;
  const padX = variant === "tag" ? LABEL_PX * 0.7 : LABEL_PX * 0.3;
  const dotSpace = dot ? LABEL_PX * 0.8 : 0;
  canvas.width = Math.ceil(textWidth + padX * 2 + dotSpace);
  canvas.height = height;

  if (variant === "tag") {
    ctx.beginPath();
    ctx.roundRect(3, 3, canvas.width - 6, height - 6, height / 2 - 3);
    ctx.fillStyle = "rgba(8, 12, 22, 0.8)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.stroke();
  } else {
    ctx.shadowColor = "rgba(4, 6, 12, 0.9)";
    ctx.shadowBlur = 14;
  }
  if (dot) {
    ctx.beginPath();
    ctx.arc(padX + LABEL_PX * 0.2, height / 2, LABEL_PX * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = dot;
    ctx.fill();
  }
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  let x = padX + dotSpace;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, x, height / 2 + LABEL_PX * 0.04);
    x += widths[i] + spacing;
  });

  const texture = canvasTexture(canvas);
  texture.anisotropy = 4;
  return { texture, aspect: canvas.width / height };
};

/** Label texture that redraws once the web font has loaded (a direct visit to /world can beat the font). */
export const useLabel = (text: string, variant: LabelVariant, color: string, dot?: string) => {
  const [label, setLabel] = useState(() => drawLabel(text, variant, color, dot));

  useEffect(() => {
    const font = labelFont(variant);
    if (document.fonts.check(font, text)) return;
    let alive = true;
    document.fonts.load(font, text).then(() => alive && setLabel(drawLabel(text, variant, color, dot)));
    return () => {
      alive = false;
    };
  }, [text, variant, color, dot]);

  useEffect(() => () => label.texture.dispose(), [label]);
  return label;
};

/* ------------------------------------------------------------------------------------------------ */
/* Materials                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

const BUILDING_VARYINGS = "varying vec3 vBox;\nvarying vec3 vBoxNormal;\nvarying vec3 vBoxSize;\nvarying vec2 vBoxSeed;";

/**
 * Buildings for instanced unit boxes (base on the ground, height along +z): lit windows on the walls, a faint glow
 * along the roof line. Window size is in layer units, so a tall tower simply gets more floors.
 * `lit` is the share of windows switched on: keep it low for wide, low blocks, whose windows blur together on screen.
 */
export const makeBuildingMaterial = ({ lit = 0.3, glow = 1.25 }: { lit?: number; glow?: number } = {}) => {
  // Low reflectance: the studio environment is tuned for chrome and would turn the roofs into pale slabs.
  const material = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.1, envMapIntensity: 0.08 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLit = { value: lit };
    shader.uniforms.uGlow = { value: glow };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${BUILDING_VARYINGS}`).replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vBox = position;
      vBoxNormal = normal;
      #ifdef USE_INSTANCING
        vBoxSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vBoxSeed = instanceMatrix[3].xy;
      #else
        vBoxSize = vec3(1.0);
        vBoxSeed = vec2(0.0);
      #endif`
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        ${BUILDING_VARYINGS}
        uniform float uLit;
        uniform float uGlow;
        float boxHash(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }`
      )
      .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= 1.0 - 0.5 * step(0.5, vBoxNormal.z); // darker roofs")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float wall = 1.0 - step(0.5, abs(vBoxNormal.z));
        float along = abs(vBoxNormal.x) > 0.5 ? (vBox.y + 0.5) * vBoxSize.y : (vBox.x + 0.5) * vBoxSize.x;
        vec2 grid = vec2(along / 0.0125, vBox.z * vBoxSize.z / 0.0145);
        vec2 cell = floor(grid);
        vec2 pane = fract(grid);
        float window = step(0.22, pane.x) * step(pane.x, 0.78) * step(0.3, pane.y) * step(pane.y, 0.78);
        float lit = step(1.0 - uLit, boxHash(cell + vBoxSeed * 173.0 + vBoxNormal.xy * 7.0));
        vec3 tone = mix(vec3(0.36, 0.92, 0.77), vec3(0.86, 0.92, 1.0), boxHash(cell.yx + vBoxSeed * 31.0));
        totalEmissiveRadiance += tone * window * lit * wall * uGlow;
        totalEmissiveRadiance += vec3(0.22, 0.55, 0.68) * smoothstep(0.9, 1.0, vBox.z) * wall * 0.5;`
      );
  };
  return material;
};

/** Brightness that falls off from the centre of a floor, for vertex-coloured additive lines (black is invisible). */
export const edgeFade = (x: number, y: number, radius: number) => Math.max(0, 1 - Math.hypot(x, y) / radius);
