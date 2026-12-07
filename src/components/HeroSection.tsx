import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import CountUp from "./shared/CountUp";
import { cn } from "@/lib/utils";

const ThreeBackground = lazy(() => import("./ThreeBackground"));

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const servicePills = ["Web Dev", "Mobile", "UI/UX", "Motion", "Content", "Cloud", "AI/ML"];

const stats = [
  { value: "50+", label: "Projects" },
  { value: "8+", label: "Services" },
  { value: "99.9%", label: "Uptime" },
  { value: "24h", label: "Response" },
];

const showcaseItems = [
  { label: "Web Development", done: true },
  { label: "UI/UX Design", done: true },
  { label: "Motion Graphics", done: true },
  { label: "Cloud & DevOps", done: false },
  { label: "AI Integration", done: false },
];

const crew = ["SH", "UX", "MA", "CS"];

// Headline split into lines and words so each word can rise in on its own.
const headline = [
  [{ text: "Engineering" }],
  [{ text: "the" }, { text: "X-factor.", accent: true }],
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: EASE },
});

const BuildCard = () => {
  const firstPending = showcaseItems.findIndex((s) => !s.done);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.5, duration: 1.2, ease: EASE }}
      className="relative hidden lg:col-span-5 lg:block"
    >
      <div aria-hidden="true" className="absolute -inset-12 rounded-full bg-[radial-gradient(closest-side,rgba(92,235,197,0.16),transparent)] blur-2xl" />

      <div className="relative rounded-[28px] bg-gradient-to-b from-white/20 via-white/[0.06] to-white/[0.02] p-px shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="rounded-[27px] bg-[hsl(228_35%_6%/0.88)] p-6 pb-10 backdrop-blur-xl">
          {/* Window chrome */}
          <div className="mb-7 flex items-center justify-between">
            <div className="flex gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2.5 rounded-full bg-white/10" />
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">sprint.shafix</span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-primary">
              <span className="live-dot" /> Live
            </span>
          </div>

          <p className="eyebrow mb-2">Current build</p>
          <h3 className="mb-6 text-xl font-medium tracking-[-0.02em]">Full-Stack Product Sprint</h3>

          <ul className="space-y-1">
            {showcaseItems.map((item, i) => {
              const inProgress = i === firstPending;
              return (
                <li
                  key={item.label}
                  className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", inProgress && "bg-white/[0.035]")}
                >
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full",
                      item.done ? "bg-primary/15 text-primary" : inProgress ? "border border-primary/40" : "border border-white/10"
                    )}
                  >
                    {item.done && <Check className="size-3" strokeWidth={3} />}
                    {inProgress && <span className="size-1.5 animate-pulse rounded-full bg-primary" />}
                  </span>
                  <span className={cn("text-sm", item.done || inProgress ? "text-foreground" : "text-muted-foreground")}>
                    {item.label}
                  </span>
                  <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {item.done ? "Done" : inProgress ? "In progress" : "Queued"}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.06] px-3 py-2.5">
            <Sparkles className="size-4 shrink-0 text-primary" />
            <span className="text-sm text-foreground">AI copilot</span>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-primary">Writing tests…</span>
          </div>

          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <div className="mb-2.5 flex justify-between font-mono text-[11px]">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-primary">60%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="progress-shimmer h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: "60%" }}
                transition={{ delay: 1.1, duration: 1.6, ease: EASE }}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="flex -space-x-2" aria-hidden="true">
              {crew.map((c) => (
                <span
                  key={c}
                  className="grid size-7 place-items-center rounded-full border-2 border-[hsl(228_35%_6%)] bg-gradient-to-b from-white/20 to-white/5 font-mono text-[9px] text-foreground"
                >
                  {c}
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">Core team + AI copilot</span>
          </div>
        </div>
      </div>

      {/* Floating proof chips */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-10 -top-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-[hsl(228_35%_7%/0.85)] px-4 py-3 shadow-2xl backdrop-blur-xl"
      >
        <span className="icon-tile size-9 rounded-lg [&_svg]:size-4">
          <ShieldCheck />
        </span>
        <div>
          <p className="text-sm font-medium leading-none">99.9%</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Uptime SLA</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-7 right-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-[hsl(228_35%_7%/0.85)] px-4 py-3 shadow-2xl backdrop-blur-xl"
      >
        <span className="icon-tile size-9 rounded-lg [&_svg]:size-4">
          <Clock />
        </span>
        <div>
          <p className="text-sm font-medium leading-none">&lt; 24h</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Response time</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const HeroSection = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  let wordIndex = 0;

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
      {/* Background layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora" />
        <div className="grid-lines absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-background" />
      </div>

      {!prefersReducedMotion && (
        <div aria-hidden="true" className="mask-radial absolute inset-0 -z-10 opacity-70">
          <Suspense fallback={null}>
            <ThreeBackground />
          </Suspense>
        </div>
      )}

      <div className="shell pb-20 pt-32 md:pt-40">
        <div className="grid items-center gap-16 lg:grid-cols-12">
          {/* Left column */}
          <div className="lg:col-span-7">
            <motion.a
              href="#lab"
              {...fadeUp(0)}
              className="group mb-9 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-4 text-sm text-muted-foreground backdrop-blur transition-colors duration-300 hover:border-white/20 hover:text-foreground"
            >
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-primary">
                New
              </span>
              Rahbar Pro is launching soon
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </motion.a>

            <h1
              aria-label="Engineering the X-factor."
              className="text-[clamp(3.25rem,7.4vw,6.75rem)] font-medium leading-[0.98] tracking-[-0.05em]"
            >
              {headline.map((line, li) => (
                <span key={li} aria-hidden="true" className="block">
                  {line.map((word) => {
                    const delay = 0.15 + wordIndex++ * 0.09;
                    return (
                      <span
                        key={word.text}
                        className="-mb-[0.12em] mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0"
                      >
                        <motion.span
                          className={cn(
                            "inline-block",
                            word.accent && "font-serif font-normal italic tracking-[-0.02em] text-accent-gradient pl-[0.02em] pr-[0.08em]"
                          )}
                          initial={{ y: "110%" }}
                          animate={{ y: "0%" }}
                          transition={{ delay, duration: 1, ease: EASE }}
                        >
                          {word.text}
                        </motion.span>
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <motion.p {...fadeUp(0.5)} className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              <span className="text-foreground">An AI-assisted digital agency.</span> One team, every digital service: senior
              people paired with AI to build software, design experiences, create motion, and write content that converts.
            </motion.p>

            <motion.div {...fadeUp(0.6)} className="mt-10 flex flex-wrap gap-3">
              <a href="#contact" className="btn-primary">
                Start your project <ArrowRight />
              </a>
              <a href="#services" className="btn-ghost">
                Explore services
              </a>
            </motion.div>

            <motion.ul {...fadeUp(0.7)} className="mt-10 flex flex-wrap gap-2" aria-label="What we do">
              {servicePills.map((pill) => (
                <li key={pill} className="chip">
                  {pill}
                </li>
              ))}
            </motion.ul>
          </div>

          <BuildCard />
        </div>

        {/* Stats row */}
        <motion.dl
          {...fadeUp(0.85)}
          className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] md:grid-cols-4"
        >
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-2 bg-background/85 px-6 py-6 backdrop-blur md:px-8">
              <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              <dd className="text-3xl font-medium tracking-[-0.03em] md:text-4xl">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
};

export default HeroSection;
