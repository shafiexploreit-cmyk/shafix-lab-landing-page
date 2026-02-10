import { Brain, Shield, MessageSquare } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const LabSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative circuit-bg" id="lab">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// OUR VENTURES</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            Built at <span className="text-gradient">Shafix.</span>
          </h2>

          {/* Bento Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Featured Card */}
            <div className="glass-card-hover p-10 md:row-span-2 flex flex-col justify-between group">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.1)' }}>
                    <Brain className="w-6 h-6 text-primary" />
                  </div>
                  <span className="tag-glow" style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}>
                    Launching Soon — 90% Ready
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">IslamQA AI</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  An ethical AI engine bridging authentic knowledge with modern NLP. Accurate, referenced, and instant.
                </p>
              </div>
              <div className="mt-8 font-mono-dev text-xs text-muted-foreground">
                {'>'} Status: Final testing phase_
              </div>
            </div>

            {/* Small Card B */}
            <div className="glass-card-hover p-8 group">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.1)' }}>
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <span className="tag-glow">Secure Architecture</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">NextGen Fintech</h3>
              <p className="text-muted-foreground leading-relaxed">
                A peer-to-peer financial transfer protocol built for speed and security.
              </p>
            </div>

            {/* Small Card C */}
            <div className="glass-card-hover p-8 group">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.1)' }}>
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <span className="tag-glow">Joint Venture</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Nexus SMS Gateway</h3>
              <p className="text-muted-foreground leading-relaxed">
                Enterprise-grade messaging infrastructure co-developed for high-volume delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LabSection;
