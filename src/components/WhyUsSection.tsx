import { Zap, ShieldCheck, Layers, HeadphonesIcon } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const reasons = [
  {
    icon: Zap,
    title: "Ship Fast",
    description: "Agile sprints, weekly demos, and no bureaucracy. Most projects go from kickoff to launch in weeks, not months.",
    stat: "2–6 weeks",
    statLabel: "avg. delivery",
  },
  {
    icon: Layers,
    title: "One Team, All Services",
    description: "Engineering, design, motion, and content under one roof. No vendor juggling, no communication gaps.",
    stat: "8 services",
    statLabel: "in-house",
  },
  {
    icon: ShieldCheck,
    title: "Production Quality",
    description: "Every deliverable is tested, reviewed, and hardened. We don't ship code we wouldn't run ourselves.",
    stat: "99.9%",
    statLabel: "uptime SLA",
  },
  {
    icon: HeadphonesIcon,
    title: "Always On Support",
    description: "Dedicated Slack channel, 24-hour response guarantee, and post-launch monitoring included on every project.",
    stat: "< 24h",
    statLabel: "response time",
  },
];

const WhyUsSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative" id="why-us">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// WHY SHAFIX LAB</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            The <span className="text-gradient">Difference.</span>
          </h2>
          <p className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">
            Dozens of agencies exist. Here's why clients choose us and stay.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reasons.map((r) => (
              <div key={r.title} className="glass-card-hover p-7 group flex flex-col">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110"
                  style={{ background: "rgba(100,240,200,0.1)" }}
                >
                  <r.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-foreground">{r.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-1">{r.description}</p>
                <div className="pt-5 border-t border-border">
                  <span className="text-2xl font-bold text-gradient">{r.stat}</span>
                  <span className="font-mono-dev text-xs text-muted-foreground ml-2">{r.statLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
