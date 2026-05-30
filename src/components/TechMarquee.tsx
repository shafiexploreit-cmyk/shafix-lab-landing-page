const row1 = [
  "React", "Next.js", "Flutter", "Laravel", "TypeScript", "Node.js",
  "Figma", "After Effects", "Tailwind CSS", "PostgreSQL", "AWS",
];

const row2 = [
  "Docker", "Kubernetes", "Python", "Kotlin", "Firebase", "Notion",
  "Lottie", "Premiere Pro", "GraphQL", "Redis", "LangChain",
];

const MarqueeRow = ({ items, reverse = false }: { items: string[]; reverse?: boolean }) => (
  <div className="relative overflow-hidden">
    <div
      className={`flex whitespace-nowrap ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
    >
      {[...items, ...items].map((tech, i) => (
        <span
          key={`${tech}-${i}`}
          className="mx-8 text-xl md:text-2xl font-bold text-muted-foreground/25 hover:text-primary transition-colors duration-300 cursor-default select-none"
        >
          {tech}
        </span>
      ))}
    </div>
  </div>
);

const TechMarquee = () => {
  return (
    <section className="py-20 border-t border-b border-border overflow-hidden">
      <p className="font-mono-dev text-sm tracking-widest text-primary mb-10 text-center">// TECH & TOOLS</p>
      <div className="flex flex-col gap-6">
        <MarqueeRow items={row1} />
        <MarqueeRow items={row2} reverse />
      </div>
    </section>
  );
};

export default TechMarquee;
