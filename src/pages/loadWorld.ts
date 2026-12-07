/** Shared loader for the /world page chunk, so the hero can prefetch it before the dive ends. */
export const loadWorld = () => import("./World");

/**
 * Fired by the hero's "Step inside" link. The hero scene answers with the dive and cancels the event;
 * if nothing cancels it (scene not loaded yet), the link navigates straight to /world.
 */
export const ENTER_WORLD_EVENT = "shafix:enter";
