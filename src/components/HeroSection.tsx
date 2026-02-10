import { useEffect, useRef } from "react";

const HeroSection = () => {
  const xRef = useRef<SVGSVGElement>(null);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden circuit-bg">
      {/* Background grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />

      {/* Floating orbs */}
      <div className="absolute top-20 left-[10%] w-72 h-72 rounded-full animate-float opacity-20"
        style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.15), transparent 70%)' }} />
      <div className="absolute bottom-20 right-[15%] w-96 h-96 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.2), transparent 70%)', animation: 'float 8s ease-in-out infinite reverse' }} />

      <div className="container mx-auto px-6 lg:px-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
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

          {/* Animated X graphic */}
          <div className="hidden lg:flex justify-center items-center">
            <svg ref={xRef} width="400" height="400" viewBox="0 0 400 400" className="animate-float">
              {/* Outer ring */}
              <circle cx="200" cy="200" r="180" fill="none" stroke="hsl(166, 100%, 70%)" strokeWidth="0.5" opacity="0.2" />
              <circle cx="200" cy="200" r="140" fill="none" stroke="hsl(166, 100%, 70%)" strokeWidth="0.3" opacity="0.15" strokeDasharray="4 8" />

              {/* X shape */}
              <line x1="100" y1="100" x2="300" y2="300" stroke="hsl(166, 100%, 70%)" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
              <line x1="300" y1="100" x2="100" y2="300" stroke="hsl(166, 100%, 70%)" strokeWidth="3" opacity="0.8" strokeLinecap="round" />

              {/* Nodes */}
              {[
                [100, 100], [300, 100], [100, 300], [300, 300], [200, 200],
                [150, 150], [250, 150], [150, 250], [250, 250]
              ].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={i === 4 ? 8 : 4} fill="hsl(166, 100%, 70%)" opacity={i === 4 ? 1 : 0.6}>
                    <animate attributeName="opacity" values={i === 4 ? "1;0.5;1" : "0.6;0.2;0.6"} dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
                  </circle>
                  {i === 4 && <circle cx={cx} cy={cy} r="16" fill="none" stroke="hsl(166, 100%, 70%)" strokeWidth="1" opacity="0.3">
                    <animate attributeName="r" values="16;24;16" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.3;0.1;0.3" dur="3s" repeatCount="indefinite" />
                  </circle>}
                </g>
              ))}

              {/* Connection lines */}
              {[
                [150, 150, 200, 200], [250, 150, 200, 200],
                [150, 250, 200, 200], [250, 250, 200, 200],
              ].map(([x1, y1, x2, y2], i) => (
                <line key={`conn-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="hsl(166, 100%, 70%)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 6">
                  <animate attributeName="strokeDashoffset" values="0;-18" dur="2s" repeatCount="indefinite" />
                </line>
              ))}

              {/* Data flow particles along X lines */}
              <circle r="2" fill="hsl(166, 100%, 70%)" opacity="0.8">
                <animateMotion dur="3s" repeatCount="indefinite" path="M100,100 L300,300" />
              </circle>
              <circle r="2" fill="hsl(166, 100%, 70%)" opacity="0.8">
                <animateMotion dur="3.5s" repeatCount="indefinite" path="M300,100 L100,300" />
              </circle>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
