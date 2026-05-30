import { useState, useEffect } from "react";
import { Phone } from "lucide-react";

const FloatingCTA = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href="#contact"
      aria-label="Book a Call"
      className="fixed bottom-8 right-8 z-50 flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm transition-all duration-300"
      style={{
        background: "hsl(var(--primary))",
        color: "hsl(var(--primary-foreground))",
        boxShadow: "0 0 24px rgba(100,240,200,0.4)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <Phone className="w-4 h-4" />
      Book a Call
    </a>
  );
};

export default FloatingCTA;
