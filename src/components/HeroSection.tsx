import { lazy, Suspense } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const ThreeBackground = lazy(() => import("./ThreeBackground"));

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

const HeroSection = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden circuit-bg">
      {!prefersReducedMotion && (
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
      )}

      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{
        backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />

      <div className="container mx-auto px-6 lg:px-16 relative z-10 pt-28 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Left column */}
          <div>
            <p className="font-mono-dev text-sm tracking-widest text-primary mb-6 uppercase">
              {'>'} Shafix Lab_
            </p>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              Engineering the{" "}
              <span className="text-gradient">X-factor.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-xl">
              One team. Every digital service. We build software, design experiences, create motion, and write content that converts.
            </p>

            {/* Service pills */}
            <div className="flex flex-wrap gap-2 mb-10">
              {servicePills.map((pill) => (
                <span key={pill} className="tag-glow">{pill}</span>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-14">
              <a href="#contact" className="glow-btn text-base">
                Start Your Project →
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-lg font-semibold border border-border text-muted-foreground hover:border-primary/50 hover:text-primary transition-all duration-300"
              >
                Our Services <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-4 border-t border-border pt-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-gradient">{s.value}</div>
                  <div className="font-mono-dev text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — floating service card */}
          <div className="hidden lg:flex justify-center items-center">
            <div className="glass-card p-8 w-full max-w-sm" style={{ animation: 'float 6s ease-in-out infinite' }}>
              <p className="font-mono-dev text-xs text-primary mb-5 tracking-widest">// CURRENT BUILD</p>
              <h3 className="text-lg font-bold mb-6 text-foreground">Full-Stack Product Sprint</h3>
              <div className="flex flex-col gap-3">
                {showcaseItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <CheckCircle2
                      className={`w-4 h-4 flex-shrink-0 ${item.done ? "text-primary" : "text-muted-foreground/30"}`}
                    />
                    <span className={`text-sm ${item.done ? "text-foreground" : "text-muted-foreground/40 line-through"}`}>
                      {item.label}
                    </span>
                    {item.done && (
                      <span className="ml-auto tag-glow text-[10px]">Done</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-5 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-dev text-xs text-muted-foreground">Progress</span>
                  <span className="font-mono-dev text-xs text-primary">60%</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: "60%", background: "hsl(var(--primary))", boxShadow: "0 0 8px rgba(100,240,200,0.6)" }}
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
