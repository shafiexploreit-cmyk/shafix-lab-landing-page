const techs = [
  "Flutter", "Laravel", "AWS", "Kotlin", "Python", "React", "TypeScript", "Docker", "PostgreSQL", "Firebase"
];

const TechMarquee = () => {
  return (
    <section className="py-20 border-t border-b border-border overflow-hidden">
      <p className="font-mono-dev text-sm tracking-widest text-primary mb-10 text-center">// TECH STACK</p>
      <div className="relative">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...techs, ...techs].map((tech, i) => (
            <span
              key={i}
              className="mx-8 text-2xl md:text-3xl font-bold text-muted-foreground/30 hover:text-primary transition-colors duration-300 cursor-default select-none"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechMarquee;
