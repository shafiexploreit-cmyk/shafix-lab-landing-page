import { Code2, Smartphone, Server, Palette, Film, PenTool, Cloud, Brain } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const services = [
  {
    icon: Code2,
    title: "Web Development",
    description: "Full-stack web apps built with React, Next.js, Laravel — fast, scalable, and production-ready.",
    tags: ["React", "Next.js", "Laravel"],
  },
  {
    icon: Smartphone,
    title: "Mobile Engineering",
    description: "Native & cross-platform apps (Flutter, Kotlin) engineered for performance on iOS and Android.",
    tags: ["Flutter", "Kotlin", "iOS/Android"],
  },
  {
    icon: Server,
    title: "Backend & APIs",
    description: "Robust server-side architecture, REST/GraphQL APIs, and microservices that handle real scale.",
    tags: ["Node.js", "Laravel", "PostgreSQL"],
  },
  {
    icon: Palette,
    title: "UI/UX Design",
    description: "Research-driven interfaces that convert. From wireframes to pixel-perfect Figma prototypes.",
    tags: ["Figma", "User Research", "Prototyping"],
  },
  {
    icon: Film,
    title: "Motion Graphics",
    description: "Brand animations, explainer videos, and motion design that make your product unforgettable.",
    tags: ["After Effects", "Lottie", "3D Motion"],
  },
  {
    icon: PenTool,
    title: "Content Writing",
    description: "SEO-optimized copy, technical docs, blog posts, and brand storytelling that drives traffic.",
    tags: ["SEO Copy", "Tech Docs", "Brand Voice"],
  },
  {
    icon: Cloud,
    title: "Cloud & DevOps",
    description: "AWS/GCP infrastructure, CI/CD pipelines, Docker, and Kubernetes for zero-downtime deployments.",
    tags: ["AWS", "Docker", "CI/CD"],
  },
  {
    icon: Brain,
    title: "AI & ML Integration",
    description: "LLM-powered features, custom ML models, and AI automation embedded into your product.",
    tags: ["OpenAI", "Python", "LangChain"],
  },
];

const ServicesSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative" id="services">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// SERVICES</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Everything You <span className="text-gradient">Need.</span>
          </h2>
          <p className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">
            One team. Every digital service. From idea to launch and beyond.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service) => (
              <div key={service.title} className="glass-card-hover p-7 group cursor-default flex flex-col">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center mb-5 transition-colors duration-300"
                  style={{ background: "rgba(100,240,200,0.1)" }}
                >
                  <service.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-foreground">{service.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">{service.description}</p>
                <div className="flex flex-wrap gap-2 mt-auto">
                  {service.tags.map((tag) => (
                    <span key={tag} className="tag-glow text-[10px]">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
