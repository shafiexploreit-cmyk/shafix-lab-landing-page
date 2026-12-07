import { ArrowUpRight, Brain, Cloud, Code2, Film, Palette, PenTool, Server, Smartphone } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";
import SpotlightCard from "./shared/SpotlightCard";

const services = [
  {
    icon: Code2,
    title: "Web Development",
    description: "Full-stack web apps built with React, Next.js, Laravel — fast, scalable, and production-ready.",
    tags: ["React", "Next.js", "Laravel"],
  },
  {
    icon: Smartphone,
    title: "Mobile Engineering",
    description: "Native & cross-platform apps (Flutter, Kotlin) engineered for performance on iOS and Android.",
    tags: ["Flutter", "Kotlin", "iOS/Android"],
  },
  {
    icon: Server,
    title: "Backend & APIs",
    description: "Robust server-side architecture, REST/GraphQL APIs, and microservices that handle real scale.",
    tags: ["Node.js", "Laravel", "PostgreSQL"],
  },
  {
    icon: Palette,
    title: "UI/UX Design",
    description: "Research-driven interfaces that convert. From wireframes to pixel-perfect Figma prototypes.",
    tags: ["Figma", "User Research", "Prototyping"],
  },
  {
    icon: Film,
    title: "Motion Graphics",
    description: "Brand animations, explainer videos, and motion design that make your product unforgettable.",
    tags: ["After Effects", "Lottie", "3D Motion"],
  },
  {
    icon: PenTool,
    title: "Content Writing",
    description: "SEO-optimized copy, technical docs, blog posts, and brand storytelling that drives traffic.",
    tags: ["SEO Copy", "Tech Docs", "Brand Voice"],
  },
  {
    icon: Cloud,
    title: "Cloud & DevOps",
    description: "AWS/GCP infrastructure, CI/CD pipelines, Docker, and Kubernetes for zero-downtime deployments.",
    tags: ["AWS", "Docker", "CI/CD"],
  },
  {
    icon: Brain,
    title: "AI & ML Integration",
    description: "LLM-powered features, custom ML models, and AI automation embedded into your product.",
    tags: ["OpenAI", "Python", "LangChain"],
  },
];

const ServicesSection = () => (
  <section className="section" id="services">
    <div className="shell">
      <SectionHeader
        index="02"
        eyebrow="Services"
        title={
          <>
            Everything you need. <Accent>Under one roof.</Accent>
          </>
        }
        description="One team. Every digital service. From idea to launch and beyond."
      />

      <Reveal>
        <ul className="hairline-grid sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => (
            <li key={service.title} className="bg-background">
              <SpotlightCard className="group flex h-full flex-col p-7 transition-colors duration-500 hover:bg-white/[0.015] md:p-8">
                <div className="mb-14 flex items-start justify-between">
                  <span className="icon-tile">
                    <service.icon />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground/70">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="flex items-center gap-2 text-lg font-medium tracking-[-0.02em]">
                  {service.title}
                  <ArrowUpRight className="size-4 -translate-x-1 text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
                <p className="mt-8 font-mono text-[11px] text-muted-foreground/80">{service.tags.join("  ·  ")}</p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.07] px-7 py-6 sm:flex-row sm:items-center md:px-8">
        <p className="text-muted-foreground">
          <span className="text-foreground">Not sure what you need?</span> Tell us the goal — we'll shape the team around it.
        </p>
        <a href="#contact" className="btn-ghost h-11 shrink-0 px-6 text-sm">
          Talk to us <ArrowUpRight />
        </a>
      </Reveal>
    </div>
  </section>
);

export default ServicesSection;
