import { ArrowRight, HeadphonesIcon, Layers, ShieldCheck, Zap } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SpotlightCard from "./shared/SpotlightCard";
import { Eyebrow } from "./shared/SectionHeader";

const reasons = [
  {
    icon: Zap,
    title: "Ship Fast",
    description: "AI-assisted workflows, agile sprints, weekly demos, and no bureaucracy. Most projects go from kickoff to launch in weeks, not months.",
    stat: "2–6 weeks",
    statLabel: "avg. delivery",
  },
  {
    icon: Layers,
    title: "One Team, All Services",
    description: "Engineering, design, motion, and content under one roof. No vendor juggling, no communication gaps.",
    stat: "8 services",
    statLabel: "in-house",
  },
  {
    icon: ShieldCheck,
    title: "Production Quality",
    description: "Every deliverable is tested, reviewed, and hardened. We don't ship code we wouldn't run ourselves.",
    stat: "99.9%",
    statLabel: "uptime SLA",
  },
  {
    icon: HeadphonesIcon,
    title: "Always On Support",
    description: "Dedicated Slack channel, 24-hour response guarantee, and post-launch monitoring included on every project.",
    stat: "< 24h",
    statLabel: "response time",
  },
];

const WhyUsSection = () => (
  <section className="section" id="why-us">
    <div className="shell grid gap-14 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Reveal className="lg:sticky lg:top-32">
          <Eyebrow index="04">Why Shafix Lab</Eyebrow>
          <h2 className="h2 mt-6">
            The <Accent>difference.</Accent>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Dozens of agencies exist. Here's why clients choose us and stay.
          </p>
          <a href="#contact" className="btn-ghost mt-10">
            Start your project <ArrowRight />
          </a>
        </Reveal>
      </div>

      <ol className="flex flex-col gap-4 lg:col-span-7">
        {reasons.map((r, i) => (
          <li key={r.title}>
            <Reveal delay={i * 0.06}>
              <SpotlightCard className="surface grid gap-8 p-7 sm:grid-cols-[1fr_auto] sm:items-end md:p-8">
                <div>
                  <div className="mb-5 flex items-center gap-4">
                    <span className="icon-tile">
                      <r.icon />
                    </span>
                    <h3 className="text-xl font-medium tracking-[-0.02em]">{r.title}</h3>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                </div>
                <div className="border-t border-white/[0.06] pt-5 sm:border-0 sm:pt-0 sm:text-right">
                  <p className="text-3xl font-medium tracking-[-0.03em] md:text-4xl">{r.stat}</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{r.statLabel}</p>
                </div>
              </SpotlightCard>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default WhyUsSection;
