import { Search, Pencil, Hammer, Rocket } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Discovery",
    description: "We deep-dive into your goals, users, and constraints to define exactly what needs to be built.",
  },
  {
    icon: Pencil,
    step: "02",
    title: "Design",
    description: "Wireframes, prototypes, and motion concepts — validated before a single line of code is written.",
  },
  {
    icon: Hammer,
    step: "03",
    title: "Build",
    description: "Agile sprints with weekly demos. Clean code, tested, reviewed, and production-hardened.",
  },
  {
    icon: Rocket,
    step: "04",
    title: "Launch",
    description: "Deployment, monitoring, and post-launch support. We don't disappear after go-live.",
  },
];

const ProcessSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative circuit-bg" id="process">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// HOW WE WORK</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            The <span className="text-gradient">Process.</span>
          </h2>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-px"
              style={{ background: "linear-gradient(90deg, transparent, hsl(var(--primary)/0.3), transparent)" }} />

            {steps.map((step) => (
              <div key={step.step} className="glass-card-hover p-7 flex flex-col items-center text-center group">
                <div className="relative mb-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{ background: "rgba(100,240,200,0.1)", border: "1px solid rgba(100,240,200,0.2)" }}
                  >
                    <step.icon className="w-7 h-7 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 font-mono-dev text-xs text-primary/50">{step.step}</span>
                </div>
                <h3 className="text-lg font-semibold mb-3 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
