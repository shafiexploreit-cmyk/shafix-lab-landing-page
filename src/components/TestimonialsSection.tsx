import { Star } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const testimonials = [
  {
    name: "Ahmed R.",
    role: "CEO, FinTech Startup",
    quote: "Shafix Lab delivered our MVP in 6 weeks. The code quality and architecture were beyond what we expected from any agency.",
    stars: 5,
  },
  {
    name: "Sarah K.",
    role: "Product Manager, SaaS Co.",
    quote: "Their UI/UX team completely transformed our dashboard. User retention went up 40% after the redesign.",
    stars: 5,
  },
  {
    name: "Omar T.",
    role: "Founder, E-commerce Brand",
    quote: "The motion graphics they produced for our launch campaign got us 2M+ views. Absolutely cinematic quality.",
    stars: 5,
  },
  {
    name: "Nadia M.",
    role: "Marketing Director",
    quote: "Content strategy and SEO copy from Shafix Lab tripled our organic traffic in 3 months. Exceptional work.",
    stars: 5,
  },
];

const TestimonialsSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative" id="testimonials">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// TESTIMONIALS</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            Clients <span className="text-gradient">Trust Us.</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass-card-hover p-8 flex flex-col gap-4">
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={`star-${i}`} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-foreground leading-relaxed">"{t.quote}"</p>
                <div className="mt-auto pt-4 border-t border-border">
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="font-mono-dev text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
