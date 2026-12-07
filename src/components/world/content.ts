export interface WorldLayer {
  /** Scale label shown in the HUD: each layer is 10× smaller than the one before. */
  scale: string;
  name: string;
  title: string;
  body: string;
}

// Placeholder copy, drawn from the landing page. Replace with the founder's story in Phase 3.
export const WORLD_LAYERS: WorldLayer[] = [
  {
    scale: "10⁰",
    name: "The agency",
    title: "Shafix Lab, seen from orbit.",
    body: "One team for every digital service: web, mobile, design, motion, content, cloud and AI, with our tech stack in orbit. Scroll to shrink 10× and see what it is made of.",
  },
  {
    scale: "10⁻¹",
    name: "The work",
    title: "A surface lit by what we ship.",
    body: "Zoom in and the planet lights up with products, platforms and brands we have built. The brightest city right now is Rahbar Pro.",
  },
  {
    scale: "10⁻²",
    name: "The process",
    title: "Every city runs on the same roads.",
    body: "Research, design, build, QA, launch. Clear stages, weekly demos and no black boxes, so you always know where your project is.",
  },
  {
    scale: "10⁻³",
    name: "The crew",
    title: "Closer still, you meet the people.",
    body: "Senior designers, engineers and storytellers who own the work from the first call to launch day, and stay on after it.",
  },
  {
    scale: "10⁻⁴",
    name: "The AI layer",
    title: "Human-led. AI-accelerated.",
    body: "Between every person runs a mesh of AI tools that speeds up research, drafts and QA. People make every decision; AI does the heavy lifting.",
  },
  {
    scale: "10⁻⁵",
    name: "Our DNA",
    title: "The code of who we are.",
    body: "Craft over shortcuts. Honesty over hype. Outcomes over output. Our values, written into every strand of the work.",
  },
  {
    scale: "10⁻⁶",
    name: "The core",
    title: "One idea holds it all together.",
    body: "At the smallest scale there is a single idea: engineer the X-factor into everything we build. The founder's message lands here soon.",
  },
];

export const LAST_LAYER = WORLD_LAYERS.length - 1;

/** Words drawn inside the 3D layers. Placeholders until Phase 3, like the copy above. */
export const WORLD_TAGS = {
  /** 10⁻¹: the brightest city on the surface. */
  work: "Rahbar Pro",
  /** 10⁻²: the stops along the road, in order. */
  process: ["Research", "Design", "Build", "QA", "Launch"],
  /** 10⁻³: one role per person around the table. */
  crew: ["Strategy", "Design", "Engineering", "Motion", "Content", "Cloud", "AI"],
  project: "Your project",
  /** 10⁻⁴: what the AI mesh helps with, and who stays in charge. */
  ai: ["Research", "Drafts", "QA", "Insights"],
  human: "Human in the loop",
  /** 10⁻⁵: values written on the highlighted base pairs. */
  values: ["Craft", "Honesty", "Outcomes"],
};
