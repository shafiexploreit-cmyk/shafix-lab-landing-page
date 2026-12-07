import { Gauge, ShieldCheck, TrendingUp } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SpotlightCard from "./shared/SpotlightCard";
import { Eyebrow } from "./shared/SectionHeader";

const pillars = [
  {
    icon: Gauge,
    title: "Extra speed",
    body: "AI-assisted workflows, lean sprints and weekly demos, with performance budgets built into every release.",
  },
  {
    icon: ShieldCheck,
    title: "Extra security",
    body: "Hardened infrastructure, reviewed code and sound auth patterns from day one.",
  },
  {
    icon: TrendingUp,
    title: "Extra scalability",
    body: "Architecture designed to grow with you, from first launch to serious scale.",
  },
];

const PhilosophySection = () => (
  <section className="section" id="about">
    <div className="shell">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <Eyebrow index="01">Our philosophy</Eyebrow>
          <h2 className="mt-6 text-3xl font-medium tracking-[-0.035em] md:text-4xl">
            The Shafix <Accent>Standard.</Accent>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-8">
          <p className="text-balance text-3xl font-medium leading-[1.15] tracking-[-0.035em] md:text-[2.75rem]">
            <span className="text-muted-foreground">Most agencies just fix the problem.</span> We add the{" "}
            <Accent>X-factor</Accent>: extra speed, extra security, and extra scalability.
          </p>
        </Reveal>
      </div>

      <div className="mt-20 grid gap-4 md:grid-cols-3">
        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <SpotlightCard className="surface h-full p-8">
              <div className="mb-12 flex items-center justify-between">
                <span className="icon-tile">
                  <p.icon />
                </span>
                <span className="font-mono text-xs text-muted-foreground">X.0{i + 1}</span>
              </div>
              <h3 className="text-xl font-medium tracking-[-0.02em]">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default PhilosophySection;
