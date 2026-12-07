import { type ReactNode, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { StudioEnvironment } from "../three/planet";
import { useGlowTexture } from "../three/useGlowTexture";
import { WORLD_FOV, worldCameraZ, worldFocusOffset } from "../three/worldFraming";
import { LAST_LAYER } from "./content";
import { PassGlow, StarField, ZoomDust } from "./effects";
import { AtomLayer } from "./layers/AtomLayer";
import { CrewLayer } from "./layers/CrewLayer";
import { DnaLayer } from "./layers/DnaLayer";
import { NeuralLayer } from "./layers/NeuralLayer";
import { PlanetLayer } from "./layers/PlanetLayer";
import { StreetsLayer } from "./layers/StreetsLayer";
import { SurfaceLayer } from "./layers/SurfaceLayer";
import { type DepthRef, LABEL_MATERIAL, smoothstep, useDiscTexture } from "./util";

/*
 * Infinite zoom, "powers of ten" style.
 * Every layer is modelled at the same size around the origin, and the next layer sits at its centre.
 * At depth d, layer i is drawn at scale 10^(d - i): 1 when you are on it, 10× bigger (flying past you) one step later,
 * and 10× smaller (a speck at the centre) one step earlier. Only the two or three layers near d are visible,
 * so the numbers stay small and nothing jitters, however deep you go.
 */

/* ------------------------------------------------------------------------------------------------ */
/* Camera rig and layer wrapper                                                                      */
/* ------------------------------------------------------------------------------------------------ */

/** Eases the drawn depth toward the scroll depth, shifts the focus clear of the story panels, adds pointer parallax. */
const WorldRig = ({ target, depth, reduced }: { target: DepthRef; depth: DepthRef; reduced: boolean }) => {
  const { camera, size } = useThree();

  // Wide screens: focus 12% right of centre (panels sit left). Narrow screens: 12% above centre (panels sit at the bottom).
  // The hero dive lands the planet on this same spot.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const offset = worldFocusOffset(size.width);
    cam.position.z = worldCameraZ(size.width / size.height);
    cam.setViewOffset(size.width, size.height, -size.width * offset.x, size.height * offset.y, size.width, size.height);
    return () => cam.clearViewOffset();
  }, [camera, size.width, size.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Reduced motion: no continuous zoom, the layers simply swap at each step.
    depth.current = reduced ? Math.round(target.current) : THREE.MathUtils.damp(depth.current, target.current, 3, dt);
    if (reduced) return;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.35, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, state.pointer.y * 0.25, 2, dt);
    // The lens opens a touch mid-step, like a rush of speed, and settles back exactly on each layer.
    const cam = camera as THREE.PerspectiveCamera;
    const f = depth.current - Math.floor(depth.current);
    const fov = WORLD_FOV * (1 + 0.06 * Math.sin(Math.PI * f));
    if (Math.abs(cam.fov - fov) > 1e-4) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
};

/** Scales a layer by 10^(depth - index) and fades it in as a speck and out as it flies past the camera. */
const Layer = ({ index, depth, children }: { index: number; depth: DepthRef; children: ReactNode }) => {
  const group = useRef<THREE.Group>(null!);

  useFrame(() => {
    const g = group.current;
    const rel = depth.current - index;
    // It appears only once you start moving toward it, so a resting layer is never covered by a speck of the next.
    const fade = rel < 0 ? smoothstep(-1, -0.6, rel) : index === LAST_LAYER ? 1 : 1 - smoothstep(0.35, 0.95, rel);
    // Words leave first: a label blown up 10× across the screen is noise, not depth.
    const labelFade = rel > 0 && index !== LAST_LAYER ? 1 - smoothstep(0.08, 0.4, rel) : fade;
    g.visible = fade > 0.002;
    if (!g.visible) return;
    g.scale.setScalar(Math.pow(10, rel));
    g.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!material) return;
      for (const m of Array.isArray(material) ? material : [material]) {
        const base = (m.userData.base ??= { opacity: m.opacity, depthWrite: m.depthWrite, transparent: m.transparent });
        // Opaque materials turn transparent only while fading, so a layer at rest renders exactly as designed.
        const transparent = base.transparent || fade < 0.999;
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.opacity = base.opacity * (m.name === LABEL_MATERIAL ? labelFade : fade);
        // A fading layer stops hiding the next one, which grows out of its centre.
        m.depthWrite = base.depthWrite && fade > 0.98;
      }
    });
  });

  return <group ref={group}>{children}</group>;
};

/* ------------------------------------------------------------------------------------------------ */
/* Scene                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

/** Reflections turned off-centre: the planet sits face-on and large here, unlike in the hero. */
const WORLD_ENV_ROTATION: [number, number, number] = [0.35, 0.9, 0];

const Layers = ({ depth, reduced }: { depth: DepthRef; reduced: boolean }) => {
  const glow = useGlowTexture();
  const disc = useDiscTexture();
  const layers = [
    <PlanetLayer glow={glow} reduced={reduced} />,
    <SurfaceLayer glow={glow} disc={disc} reduced={reduced} />,
    <StreetsLayer glow={glow} reduced={reduced} />,
    <CrewLayer glow={glow} disc={disc} reduced={reduced} />,
    <NeuralLayer glow={glow} reduced={reduced} />,
    <DnaLayer glow={glow} reduced={reduced} />,
    <AtomLayer glow={glow} reduced={reduced} />,
  ];
  return (
    <>
      {layers.map((layer, i) => (
        <Layer key={i} index={i} depth={depth}>
          {layer}
        </Layer>
      ))}
      <PassGlow depth={depth} glow={glow} />
    </>
  );
};

/** The Shafix micro universe: scroll depth (in layers) comes in through `target`. */
const WorldScene = ({ target, reduced }: { target: DepthRef; reduced: boolean }) => {
  const depth = useRef(0);
  return (
    <Canvas
      // Long lens from far back: same framing as a close camera, without the fisheye stretch on nearby satellites.
      camera={{ position: [0, 0, 12], fov: WORLD_FOV, near: 0.05, far: 400 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      dpr={[1, 1.5]}
      // The story panels sit on top of the canvas: read the pointer from the whole page.
      eventSource={document.getElementById("root") ?? undefined}
      eventPrefix="client"
    >
      <WorldRig target={target} depth={depth} reduced={reduced} />
      <StarField depth={depth} reduced={reduced} />
      <ZoomDust depth={depth} target={target} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 5]} intensity={1.6} />
      <Layers depth={depth} reduced={reduced} />
      <StudioEnvironment rotation={WORLD_ENV_ROTATION} />
    </Canvas>
  );
};

export default WorldScene;
