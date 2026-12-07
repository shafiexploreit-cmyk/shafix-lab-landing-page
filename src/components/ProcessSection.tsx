import { motion } from "framer-motion";
import { Hammer, Pencil, Rocket, Search } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Discovery",
    description: "We deep-dive into your goals, users, and constraints, with AI-assisted research, to define exactly what needs to be built.",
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
    description: "Agile sprints with weekly demos. AI pair-programming, human code review: tested and production-hardened.",
  },
  {
    icon: Rocket,
    step: "04",
    title: "Launch",
    description: "Deployment, monitoring, and post-launch support. We don't disappear after go-live.",
  },
];

const ProcessSection = () => (
  <section className="section overflow-hidden" id="process">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(50%_50%_at_50%_0%,rgba(92,235,197,0.07),transparent)]"
    />
    <div className="shell relative">
      <SectionHeader
        index="05"
        eyebrow="How we work"
        title={
          <>
            The <Accent>process.</Accent>
          </>
        }
        description="Four focused phases — no black boxes, no surprises. You see real progress every week."
      />

      <div className="relative">
        {/* Connector line that draws itself in */}
        <div aria-hidden="true" className="absolute inset-x-0 top-7 hidden h-px bg-white/[0.08] md:block">
          <motion.div
            className="h-full origin-left bg-gradient-to-r from-primary via-primary/60 to-transparent"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1.8, ease: EASE }}
          />
        </div>

        <ol className="grid gap-12 md:grid-cols-4 md:gap-6">
          {steps.map((step, i) => (
            <li key={step.step}>
              <Reveal delay={0.15 + i * 0.12} className="relative">
                <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-white/10 bg-background text-primary shadow-[0_0_0_8px_hsl(var(--background))]">
                  <step.icon className="size-5" />
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 right-0 select-none text-[6.5rem] font-semibold leading-none tracking-[-0.06em] text-white/[0.035]"
                >
                  {step.step}
                </span>
                <p className="mt-8 font-mono text-xs text-primary">Step {step.step}</p>
                <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em]">{step.title}</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default ProcessSection;
