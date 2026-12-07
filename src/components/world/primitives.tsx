import * as THREE from "three";
import { LABEL_MATERIAL, type LabelVariant, type Vec3, useLabel } from "./util";

export const Glow = ({ map, color, scale, opacity = 0.8, position }: { map: THREE.Texture; color: string; scale: number; opacity?: number; position?: Vec3 }) => (
  <sprite scale={scale} position={position}>
    <spriteMaterial map={map} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);

/** Where the label sits relative to its point, in screen space: above it, or to its left/right. */
type Anchor = "center" | "above" | "right" | "left";

const ANCHORS: Record<Anchor, THREE.Vector2> = {
  center: new THREE.Vector2(0.5, 0.5),
  above: new THREE.Vector2(0.5, -0.45),
  right: new THREE.Vector2(-0.12, 0.5),
  left: new THREE.Vector2(1.12, 0.5),
};

interface LabelProps {
  text: string;
  position?: Vec3;
  /** Height in layer units. */
  height?: number;
  variant?: LabelVariant;
  color?: string;
  /** Colour of a status dot before the text. */
  dot?: string;
  opacity?: number;
  anchor?: Anchor;
}

/** A word drawn inside the scene. It always faces you, scales with its layer and fades with it. */
export const Label = ({ text, position, height = 0.1, variant = "tag", color = "#e9edf5", dot, opacity = 1, anchor = "center" }: LabelProps) => {
  const { texture, aspect } = useLabel(text, variant, color, dot);
  return (
    <sprite position={position} scale={[height * aspect, height, 1]} center={ANCHORS[anchor]}>
      <spriteMaterial name={LABEL_MATERIAL} map={texture} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};
