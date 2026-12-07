import { type MouseEvent, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import CountUp from "./shared/CountUp";
import Magnetic from "./shared/Magnetic";
import { OrbitMark } from "./Logo";
import { ENTER_WORLD_EVENT, loadWorld } from "@/pages/loadWorld";
import { cn } from "@/lib/utils";

const HeroScene = lazy(() => import("./HeroScene"));

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const servicePills = ["Web Dev", "Mobile", "UI/UX", "Motion", "Content", "Cloud", "AI/ML"];

const stats = [
  { value: "50+", label: "Projects" },
  { value: "8+", label: "Services" },
  { value: "99.9%", label: "Uptime" },
  { value: "24h", label: "Response" },
];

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

// Glass chip under the 3D scene. Uptime and response time live in the stats row, so the orbits stay uncluttered.
const chips = [
  { icon: Sparkles, value: "Human-led", label: "AI-accelerated", className: "bottom-[2%] right-[8%]", y: [0, 6, 0], duration: 7.5 },
];

const HeroSection = () => {
  const navigate = useNavigate();
  let wordIndex = 0;

  // Ask the 3D scene to dive into the planet; if the scene is not loaded yet, go straight to /world.
  const enterWorld = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const event = new CustomEvent(ENTER_WORLD_EVENT, { cancelable: true });
    window.dispatchEvent(event);
    if (!event.defaultPrevented) navigate("/world");
  };

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
      {/* Background layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora" />
        <div className="grid-lines absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-background" />
      </div>

      {/* WebGL: particle field + glass X (static for reduced motion) */}
      <div aria-hidden="true" className="mask-radial absolute inset-0 -z-10">
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>
      </div>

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
              <Magnetic>
                <a href="#contact" className="btn-primary">
                  Start your project <ArrowRight />
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#services" className="btn-ghost">
                  Explore services
                </a>
              </Magnetic>
              <a
                href="/world"
                onClick={enterWorld}
                onPointerEnter={loadWorld}
                onFocus={loadWorld}
                className="group inline-flex h-12 items-center gap-2.5 rounded-full px-3 text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                <OrbitMark className="size-5" />
                Step inside Shafix
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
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

          {/* Right column: room for the planet and its orbiting tech stack, with a hint and a chip beneath */}
          <div aria-hidden="true" className="relative hidden h-[540px] lg:col-span-5 lg:block">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2, duration: 1 }}
              className="absolute bottom-[15%] right-[8%] flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              <span className="text-primary">✦</span> Click a satellite · or the planet
            </motion.p>
            {chips.map((chip, i) => (
              <motion.div
                key={chip.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1, y: chip.y }}
                transition={{
                  opacity: { delay: 1 + i * 0.15, duration: 0.8 },
                  scale: { delay: 1 + i * 0.15, duration: 0.8, ease: EASE },
                  y: { duration: chip.duration, repeat: Infinity, ease: "easeInOut" },
                }}
                className={cn(
                  "absolute flex items-center gap-3 rounded-2xl border border-white/10 bg-[hsl(228_35%_7%/0.6)] px-4 py-3 shadow-2xl backdrop-blur-xl",
                  chip.className
                )}
              >
                <span className="icon-tile size-9 rounded-lg [&_svg]:size-4">
                  <chip.icon />
                </span>
                <div>
                  <p className="text-sm font-medium leading-none">{chip.value}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{chip.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <motion.dl
          {...fadeUp(0.85)}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] md:grid-cols-4"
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
