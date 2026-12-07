import { ArrowUpRight, Cpu, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";
import SpotlightCard from "./shared/SpotlightCard";
import BuildCard from "./BuildCard";

// Who does what in each phase: AI speeds the work up, people own the decisions.
const phases = [
  {
    phase: "Research",
    ai: "Scans markets, docs and competitors fast, and surfaces what matters.",
    people: "Set the goals, ask the right questions and decide the scope.",
  },
  {
    phase: "Design",
    ai: "Explores layouts, variations and copy options at speed.",
    people: "Curate, refine and own the final experience.",
  },
  {
    phase: "Build",
    ai: "Pair-programs, scaffolds boilerplate and writes tests.",
    people: "Architect the system and review every pull request.",
  },
  {
    phase: "Content",
    ai: "Drafts, summarizes and optimizes for search.",
    people: "Shape the voice, fact-check and approve.",
  },
  {
    phase: "QA & Launch",
    ai: "Flags bugs, regressions and edge cases early.",
    people: "Sign off every release and stay on call after go-live.",
  },
];

const principles = [
  {
    icon: Sparkles,
    title: "Faster, leaner delivery",
    body: "AI takes the busywork, so sprints move quicker and your budget goes further.",
  },
  {
    icon: ShieldCheck,
    title: "Human accountability",
    body: "A real person owns every decision, every code review and every release.",
  },
  {
    icon: Cpu,
    title: "AI in your product, too",
    body: "Want AI features of your own? We build them: LLM features, automation and custom models.",
    link: { label: "AI & ML Integration", href: "#services" },
  },
];

const AIWorkflowSection = () => (
  <section className="section overflow-hidden" id="ai">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-24 -z-10 size-[640px] rounded-full bg-[radial-gradient(closest-side,rgba(129,140,248,0.10),transparent)]"
    />
    <div className="shell">
      <SectionHeader
        index="02"
        eyebrow="AI-assisted studio"
        title={
          <>
            Human-led. <Accent>AI-accelerated.</Accent>
          </>
        }
        description="Shafix Lab is an AI-assisted agency. AI works alongside our team in every phase, so you get senior thinking at startup speed, and people still make every call."
      />

      <Reveal>
        <div className="surface overflow-hidden">
          {/* Column headings (desktop) */}
          <div className="hidden grid-cols-[200px_1fr_1fr] border-b border-white/[0.07] md:grid">
            <p className="field-label px-8 py-5">Phase</p>
            <p className="field-label flex items-center gap-2 bg-primary/[0.04] px-8 py-5 text-primary">
              <Sparkles className="size-3.5" /> AI accelerates
            </p>
            <p className="field-label flex items-center gap-2 px-8 py-5">
              <UserRound className="size-3.5" /> People decide
            </p>
          </div>

          <ol>
            {phases.map((p, i) => (
              <li
                key={p.phase}
                className="grid border-white/[0.07] md:grid-cols-[200px_1fr_1fr] [&:not(:last-child)]:border-b"
              >
                <div className="flex items-baseline gap-3 px-6 pb-2 pt-6 md:px-8 md:py-6">
                  <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="text-lg font-medium tracking-[-0.02em]">{p.phase}</h3>
                </div>
                <div className="flex gap-3 px-6 py-3 md:bg-primary/[0.04] md:px-8 md:py-6">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary md:hidden" aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-foreground/85">
                    <span className="sr-only">AI: </span>
                    {p.ai}
                  </p>
                </div>
                <div className="flex gap-3 px-6 pb-6 pt-3 md:px-8 md:py-6">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground md:hidden" aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <span className="sr-only">People: </span>
                    {p.people}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* The sprint card: team and AI copilot working side by side */}
        <Reveal className="lg:col-span-5">
          <BuildCard className="h-full" />
        </Reveal>

        <div className="flex flex-col gap-4 lg:col-span-7">
          {principles.map((pr, i) => (
            <Reveal key={pr.title} delay={0.08 + i * 0.08} className="flex-1">
              <SpotlightCard className="surface flex h-full items-center gap-5 p-7">
                <span className="icon-tile">
                  <pr.icon />
                </span>
                <div className="flex flex-col">
                  <h3 className="text-lg font-medium tracking-[-0.02em]">{pr.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pr.body}</p>
                  {pr.link && (
                    <a
                      href={pr.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-primary transition-colors hover:text-foreground"
                    >
                      {pr.link.label} <ArrowUpRight className="size-3.5" />
                    </a>
                  )}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default AIWorkflowSection;
