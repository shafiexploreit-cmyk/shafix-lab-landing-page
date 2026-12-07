/** Brand colours and the tech-stack orbits shared by the hero and /world. */
export const MINT = "#5cebc5";
export const WHITE = "#e9edf5";
export const SKY = "#7dd3fc";
export const VIOLET = "#a5b4fc";

export interface Satellite {
  tech: string;
  /** Revealed when the satellite is clicked: what this tool means for the client. */
  word: string;
  color: string;
}

// Three tilted orbits around the planet; each satellite is part of the tech stack.
export const ORBITS: { radius: number; tilt: [number, number, number]; speed: number; satellites: Satellite[] }[] = [
  {
    radius: 1.9,
    tilt: [1.18, 0, 0.32],
    speed: 0.24,
    satellites: [
      { tech: "React", word: "Feels instant", color: WHITE },
      { tech: "Next.js", word: "Found on Google", color: MINT },
      { tech: "Node.js", word: "Real-time", color: WHITE },
    ],
  },
  {
    radius: 2.4,
    tilt: [1.32, 0, -0.55],
    speed: -0.17,
    satellites: [
      { tech: "Figma", word: "Pixel-perfect", color: MINT },
      { tech: "After Effects", word: "Scroll-stopping", color: SKY },
      { tech: "Flutter", word: "One codebase", color: WHITE },
    ],
  },
  {
    radius: 2.95,
    tilt: [1.02, 0.35, 0.95],
    speed: 0.13,
    satellites: [
      { tech: "AWS", word: "Never sleeps", color: SKY },
      { tech: "LangChain", word: "AI that acts", color: VIOLET },
    ],
  },
];
