import { Smartphone, Server, RefreshCw } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const services = [
  {
    icon: Smartphone,
    title: "Mobile Engineering",
    description: "Native & Cross-platform apps (Flutter/Compose) built for performance.",
  },
  {
    icon: Server,
    title: "Backend Architecture",
    description: "Robust server-side solutions (Laravel/Cloud) that handle high traffic.",
  },
  {
    icon: RefreshCw,
    title: "Digital Transformation",
    description: "Modernizing legacy systems for the future.",
  },
];

const ServicesSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative" id="services">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// SERVICES</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            What We <span className="text-gradient">Build.</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {services.map((service) => (
              <div key={service.title} className="glass-card-hover p-8 group cursor-default">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-6 transition-colors duration-300"
                  style={{ background: 'hsl(var(--primary) / 0.1)' }}>
                  <service.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
