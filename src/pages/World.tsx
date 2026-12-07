import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { ArrowDown, ArrowRight, X } from "lucide-react";
import Logo from "@/components/Logo";
import WorldScene from "@/components/world/WorldScene";
import { LAST_LAYER, WORLD_LAYERS } from "@/components/world/content";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
  const readoutRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  const jumpTo = useCallback(
    (layer: number) => window.scrollTo({ top: layer * stepHeight(sectionsRef.current), behavior: reduced ? "instant" : "smooth" }),
    [reduced]
  );

  useEffect(() => {
    const previous = document.title;
    document.title = "Inside Shafix — the Shafix Lab micro universe";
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

  // Scroll position → depth. Drives the scene, the scale marker and the active layer, without re-rendering per frame.
  useEffect(() => {
    const onScroll = () => {
      const depth = Math.min(LAST_LAYER, Math.max(0, window.scrollY / stepHeight(sectionsRef.current)));
      target.current = depth;
      if (markerRef.current) markerRef.current.style.top = `${(depth / LAST_LAYER) * 100}%`;
      if (readoutRef.current) readoutRef.current.textContent = formatScale(depth);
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

  const current = WORLD_LAYERS[active];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative bg-background text-foreground">
        {/* 3D universe behind everything */}
        <div aria-hidden="true" className="fixed inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(55%_50%_at_62%_50%,rgba(92,235,197,0.07),transparent_70%)] max-lg:bg-[radial-gradient(70%_45%_at_50%_38%,rgba(92,235,197,0.08),transparent_70%)]" />
          <WorldScene target={target} reduced={reduced} />
        </div>

        {/* Top bar */}
        <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 pt-5 md:px-8 md:pt-6">
          <Link to="/" aria-label="Shafix Lab — back to home" className="rounded-lg">
            <Logo />
          </Link>
          <p aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground md:hidden">
            {current.scale} · {current.name}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-muted-foreground backdrop-blur-md transition-colors duration-300 hover:border-white/25 hover:text-foreground"
          >
            <span className="max-md:sr-only">Exit</span>
            <kbd className="hidden rounded border border-white/15 px-1.5 font-mono text-[10px] md:inline">Esc</kbd>
            <X className="size-4 md:hidden" aria-hidden="true" />
          </Link>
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
                  onClick={() => jumpTo(i)}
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
            Zoom <span ref={readoutRef} className="ml-1 text-primary">10⁰</span>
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
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ amount: 0.6 }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="surface w-full max-w-md bg-[hsl(228_35%_6%/0.72)] p-6 backdrop-blur-xl md:p-8"
                >
                  <p className="eyebrow">
                    <span className="text-primary">{layer.scale}</span> {layer.name}
                  </p>
                  <Heading id={`layer-${i}`} className="mt-4 text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] md:text-4xl">
                    {layer.title}
                  </Heading>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{layer.body}</p>

                  {i === 0 && (
                    <button
                      onClick={() => jumpTo(1)}
                      className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary"
                    >
                      Scroll to shrink 10× <ArrowDown className="size-3.5 motion-safe:animate-bounce" />
                    </button>
                  )}

                  {i === LAST_LAYER && (
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link to="/#contact" className="btn-primary">
                        Start a project <ArrowRight />
                      </Link>
                      <button onClick={() => jumpTo(0)} className="btn-ghost">
                        Back to orbit
                      </button>
                    </div>
                  )}
                </motion.div>
              </section>
            );
          })}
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
