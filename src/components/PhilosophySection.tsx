import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const PhilosophySection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative circuit-bg" id="about">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref} className="max-w-3xl mx-auto text-center">
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4">// OUR PHILOSOPHY</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-8">
            The Shafix <span className="text-gradient">Standard.</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-12">
            Most agencies just fix the problem. We add the X-factor:{" "}
            <span className="text-foreground font-medium">Extra speed</span>,{" "}
            <span className="text-foreground font-medium">Extra security</span>, and{" "}
            <span className="text-foreground font-medium">Extra scalability</span>.
          </p>

          <div className="grid grid-cols-3 gap-8 mt-16">
            {[
              { value: "10x", label: "Faster Delivery" },
              { value: "99.9%", label: "Uptime SLA" },
              { value: "50+", label: "Projects Shipped" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-gradient mb-2">{stat.value}</div>
                <div className="font-mono-dev text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhilosophySection;
