/**
 * Camera framing for /world, shared with the hero so the dive lands the planet exactly where /world shows it.
 * A long lens from far back; on narrow screens the camera backs off so the layers still fit the width.
 */
export const WORLD_FOV = 18;
export const WORLD_PLANET_RADIUS = 1.2;
const TAN = Math.tan((WORLD_FOV / 2) * (Math.PI / 180));

/** Camera distance: 12 units, or further back when the screen is too narrow to fit ±1.5 units across. */
export const worldCameraZ = (aspect: number) => Math.max(12, 1.5 / (TAN * aspect));

/** Planet radius on /world as a fraction of half the screen height. Its front touches the origin, so its centre is R further away. */
export const worldPlanetRatio = (aspect: number) => WORLD_PLANET_RADIUS / ((worldCameraZ(aspect) + WORLD_PLANET_RADIUS) * TAN);

/** /world shifts its focus right on wide screens and up on narrow ones, clear of the story panels. */
export const worldFocusOffset = (width: number) => (width >= 1024 ? { x: 0.12, y: 0 } : { x: 0, y: 0.12 });
