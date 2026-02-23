import ThreeBackground from "./ThreeBackground";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden circuit-bg">
      {/* 3D Background */}
      <ThreeBackground />

      {/* Background grid pattern (kept for texture, very subtle) */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{
        backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />

      <div className="container mx-auto px-6 lg:px-16 relative z-10 pointer-events-none">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="pointer-events-auto">
            <p className="font-mono-dev text-sm tracking-widest text-primary mb-6 uppercase">
              {'>'} Shafix Lab_
            </p>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              Engineering the{" "}
              <span className="text-gradient">X-factor.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-10 max-w-xl">
              We don't just build software. We engineer digital solutions that scale, perform, and exceed expectations.
            </p>
            <a href="#contact" className="glow-btn text-base">
              Start Your Project →
            </a>
          </div>

          {/* Right side - Empty to show 3D background clearly, or we can add a specific 3D element here later */}
          <div className="hidden lg:flex justify-center items-center h-[500px]">
            {/* The 3D background fills the screen, so this space lets it shine through */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
