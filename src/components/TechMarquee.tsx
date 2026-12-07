import { cn } from "@/lib/utils";

const row1 = [
  "React", "Next.js", "Flutter", "Laravel", "TypeScript", "Node.js",
  "Figma", "After Effects", "Tailwind CSS", "PostgreSQL", "AWS",
];

const row2 = [
  "Docker", "Kubernetes", "Python", "Kotlin", "Firebase", "Notion",
  "Lottie", "Premiere Pro", "GraphQL", "Redis", "LangChain",
];

const MarqueeRow = ({ items, reverse = false }: { items: string[]; reverse?: boolean }) => (
  <div className="mask-fade-x overflow-hidden">
    <div
      className={cn(
        "flex w-max whitespace-nowrap hover:[animation-play-state:paused]",
        reverse ? "animate-marquee-reverse" : "animate-marquee"
      )}
    >
      {[...items, ...items].map((tech, i) => (
        <span
          key={`${tech}-${i}`}
          className="mx-6 inline-flex cursor-default select-none items-center gap-12 text-xl font-medium tracking-[-0.02em] text-white/25 transition-colors duration-300 hover:text-white/85 md:text-2xl"
        >
          {tech}
          <span className="text-xs text-primary/40">✦</span>
        </span>
      ))}
    </div>
  </div>
);

const TechMarquee = () => (
  <section aria-label="Tech and tools" className="relative border-y border-white/[0.06] py-12 md:py-14">
    <p className="eyebrow mb-9 flex w-full justify-center">Tools &amp; stacks we ship with</p>
    <ul className="sr-only">
      {[...row1, ...row2].map((tech) => (
        <li key={tech}>{tech}</li>
      ))}
    </ul>
    <div aria-hidden="true" className="flex flex-col gap-5">
      <MarqueeRow items={row1} />
      <MarqueeRow items={row2} reverse />
    </div>
  </section>
);

export default TechMarquee;
