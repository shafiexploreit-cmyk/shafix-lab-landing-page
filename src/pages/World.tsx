import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import Logo, { OrbitMark } from "@/components/Logo";
import WorldScene from "@/components/world/WorldScene";
import { FOUNDER_LETTER, LAST_LAYER, WORLD_LAYERS } from "@/components/world/content";
import { WorldSound } from "@/components/world/sound";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Play mode: how long each layer holds before shrinking to the next. Long enough to read its panel. */
const PLAY_STEP_MS = 6000;

const PILL =
  "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-muted-foreground backdrop-blur-md transition-colors duration-300 hover:border-white/25 hover:text-foreground max-md:px-2.5";

const PANEL = "surface w-full max-w-md bg-[hsl(228_35%_6%/0.72)] p-6 backdrop-blur-xl md:p-8";

const PANEL_MOTION = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { amount: 0.5 },
  transition: { duration: 0.8, ease: EASE },
};

/** Height of one layer's screen: the first section's height (100svh), so mobile URL-bar resizes stay in step. */
const stepHeight = (sections: HTMLElement | null) =>
  (sections?.firstElementChild as HTMLElement | null)?.offsetHeight || window.innerHeight;

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Live zoom readout: 0 → 10⁰, 2.4 → 10⁻²·⁴, 3 → 10⁻³. */
const formatScale = (depth: number) => {
  const tenths = Math.round(depth * 10);
  if (tenths === 0) return "10⁰";
  const [whole, fraction] = [Math.floor(tenths / 10), tenths % 10];
  return `10⁻${SUPERSCRIPT[whole]}${fraction ? `·${SUPERSCRIPT[fraction]}` : ""}`;
};

/** /world: the Shafix micro universe. Each scroll step shrinks you 10× into the next layer of the story. */
const World = () => {
  const reduced = usePrefersReducedMotion();
  const navigate = useNavigate();
  const target = useRef(0); // scroll depth in layers, read by the 3D scene every frame
  const sectionsRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const readoutRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const restarting = useRef(false);
  const sound = useMemo(() => new WorldSound(), []);
  const [soundOn, setSoundOn] = useState(false);

  const jumpTo = useCallback(
    (layer: number) => window.scrollTo({ top: layer * stepHeight(sectionsRef.current), behavior: reduced ? "instant" : "smooth" }),
    [reduced]
  );

  /** A jump the visitor asked for takes over from play mode. */
  const goTo = (layer: number) => {
    setPlaying(false);
    jumpTo(layer);
  };

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    setPlaying(true);
    // Start moving at once; from the core, start the journey over.
    restarting.current = active >= LAST_LAYER;
    jumpTo(restarting.current ? 0 : active + 1);
  };

  // Sound starts inside the click itself, which is what lets the browser play it.
  const toggleSound = () => {
    if (soundOn) sound.stop();
    else {
      sound.start();
      sound.setDepth(active);
    }
    setSoundOn(!soundOn);
  };

  useEffect(() => {
    const previous = document.title;
    document.title = "Inside Shafix — a journey a million times smaller | Shafix Lab";
    return () => {
      document.title = previous;
    };
  }, []);

  // Each layer is one screen tall; ease the scroll into place at each 10× step.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("snap-y", "snap-proximity");
    return () => html.classList.remove("snap-y", "snap-proximity");
  }, []);

  // Scroll position → depth. Drives the scene, the scale marker, the readouts and the active layer, without re-rendering per frame.
  useEffect(() => {
    const onScroll = () => {
      const depth = Math.min(LAST_LAYER, Math.max(0, window.scrollY / stepHeight(sectionsRef.current)));
      target.current = depth;
      if (markerRef.current) markerRef.current.style.top = `${(depth / LAST_LAYER) * 100}%`;
      const readout = formatScale(depth);
      readoutRefs.current.forEach((el) => el && (el.textContent = readout));
      setActive(Math.round(depth));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && navigate("/");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  // Play mode: hold each layer, then shrink to the next; stop at the core.
  useEffect(() => {
    if (!playing) return;
    if (restarting.current) {
      if (active === 0) restarting.current = false;
      else return;
    }
    if (active >= LAST_LAYER) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => jumpTo(active + 1), PLAY_STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, active, jumpTo]);

  // Any scroll, swipe or key from the visitor hands control back to them. Not the play buttons themselves: a tap on
  // Pause fires touchstart before click, and stopping there would let the click start play again.
  useEffect(() => {
    if (!playing) return;
    const stop = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-play-control]")) return;
      setPlaying(false);
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [playing]);

  // A whoosh on every 10× step, and a slightly brighter drone the deeper you go.
  const heardLayer = useRef(0);
  useEffect(() => {
    if (active === heardLayer.current) return;
    heardLayer.current = active;
    sound.whoosh();
    sound.setDepth(active);
  }, [active, sound]);

  useEffect(() => () => sound.dispose(), [sound]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative bg-background text-foreground">
        {/* 3D universe behind everything */}
        <div aria-hidden="true" className="fixed inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(55%_50%_at_62%_50%,rgba(92,235,197,0.07),transparent_70%)] max-lg:bg-[radial-gradient(70%_45%_at_50%_38%,rgba(92,235,197,0.08),transparent_70%)]" />
          <WorldScene target={target} reduced={reduced} />
        </div>

        {/* Play mode: time left on this layer */}
        {playing && (
          <motion.span
            key={active}
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: PLAY_STEP_MS / 1000, ease: "linear" }}
            className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-primary/40 to-primary"
          />
        )}

        {/* Top bar */}
        <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-5 pt-5 md:px-8 md:pt-6">
          <Link to="/" aria-label="Shafix Lab — back to home" className="rounded-lg">
            <Logo />
          </Link>
          <p
            ref={(el) => {
              readoutRefs.current[0] = el;
            }}
            aria-hidden="true"
            className="font-mono text-[11px] tracking-[0.12em] text-primary md:hidden"
          >
            10⁰
          </p>
          <div className="flex items-center gap-2">
            <button onClick={togglePlay} data-play-control className={PILL}>
              {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              <span className="max-md:sr-only">{playing ? "Pause" : "Play"}</span>
            </button>
            <button onClick={toggleSound} aria-pressed={soundOn} aria-label="Sound" className={PILL}>
              {soundOn ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
            </button>
            <Link to="/" className={PILL}>
              <span className="max-md:sr-only">Exit</span>
              <kbd className="hidden rounded border border-white/15 px-1.5 font-mono text-[10px] md:inline">Esc</kbd>
              <X className="size-4 md:hidden" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Scale meter: 10⁰ at the top, 10⁻⁶ at the bottom; click a step to jump there */}
        <nav aria-label="Scale" className="fixed right-6 top-1/2 z-40 hidden h-72 -translate-y-1/2 md:block">
          <span aria-hidden="true" className="absolute -right-px top-0 h-full w-px bg-white/10" />
          <span
            ref={markerRef}
            aria-hidden="true"
            className="absolute -right-[4px] top-0 size-[7px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_rgba(var(--primary-rgb),0.9)]"
          />
          <ol>
            {WORLD_LAYERS.map((layer, i) => (
              <li key={layer.scale} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / LAST_LAYER) * 100}%` }}>
                <button
                  onClick={() => goTo(i)}
                  aria-current={i === active ? "step" : undefined}
                  className={cn(
                    "group flex items-center gap-3 whitespace-nowrap py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                    i === active ? "text-foreground" : "text-muted-foreground/60 hover:text-foreground"
                  )}
                >
                  <span className={cn("transition-opacity duration-300", i === active ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                    {layer.name}
                  </span>
                  <span>{layer.scale}</span>
                  <span aria-hidden="true" className="h-px w-2.5 bg-current" />
                </button>
              </li>
            ))}
          </ol>
          <p aria-hidden="true" className="absolute -bottom-12 right-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground/60">
            Zoom{" "}
            <span
              ref={(el) => {
                readoutRefs.current[1] = el;
              }}
              className="ml-1 text-primary"
            >
              10⁰
            </span>
          </p>
        </nav>

        {/* One screen per layer; the panel tells that layer's part of the story */}
        <main ref={sectionsRef} className="relative z-10">
          {WORLD_LAYERS.map((layer, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <section
                key={layer.scale}
                aria-labelledby={`layer-${i}`}
                className="flex h-[100svh] snap-start items-end px-4 pb-6 md:px-[6vw] lg:items-center lg:pb-0"
              >
                <motion.div {...PANEL_MOTION} className={PANEL}>
                  <p className="eyebrow">
                    <span className="text-primary">{layer.scale}</span> {layer.name}
                  </p>
                  <Heading id={`layer-${i}`} className="mt-4 text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] md:text-4xl">
                    {layer.title}
                  </Heading>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{layer.body}</p>

                  {i === 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.2em]">
                      <button onClick={() => goTo(1)} className="inline-flex items-center gap-2 text-primary">
                        Scroll to shrink 10× <ArrowDown className="size-3.5 motion-safe:animate-bounce" />
                      </button>
                      <button
                        onClick={togglePlay}
                        data-play-control
                        className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Play className="size-3.5" aria-hidden="true" /> Play the journey
                      </button>
                    </div>
                  )}

                  {i === LAST_LAYER && (
                    <button
                      onClick={() => goTo(LAST_LAYER + 1)}
                      className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary"
                    >
                      Read the founder’s note <ArrowDown className="size-3.5 motion-safe:animate-bounce" />
                    </button>
                  )}
                </motion.div>
              </section>
            );
          })}

          {/* Past the core: the zoom has stopped, the core stays in view, and the founder's note scrolls up over it */}
          <section aria-labelledby="founder-note" className="flex min-h-[100svh] snap-start items-end px-4 pb-6 pt-24 md:px-[6vw] lg:items-center lg:py-24">
            <motion.figure {...PANEL_MOTION} className={PANEL}>
              <h2 id="founder-note" className="eyebrow">
                <OrbitMark className="size-4" /> A note from the founder
              </h2>
              <blockquote className="mt-5 space-y-3 font-serif text-xl italic leading-snug text-foreground/90 md:text-2xl">
                {FOUNDER_LETTER.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </blockquote>
              <figcaption className="mt-6 border-t border-white/[0.08] pt-5">
                <span className="block text-sm font-medium">{FOUNDER_LETTER.name}</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-primary">{FOUNDER_LETTER.role}</span>
              </figcaption>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/#contact" className="btn-primary">
                  Start a project <ArrowRight />
                </Link>
                <button onClick={() => goTo(0)} className="btn-ghost">
                  Back to orbit
                </button>
              </div>
            </motion.figure>
          </section>
        </main>

        {/* Arrive from the dive: fade in from ink */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="pointer-events-none fixed inset-0 z-[100] bg-background"
        />
      </div>
    </MotionConfig>
  );
};

export default World;
