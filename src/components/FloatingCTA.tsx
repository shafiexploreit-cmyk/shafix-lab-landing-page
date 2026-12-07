import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const FloatingCTA = () => {
  const [pastHero, setPastHero] = useState(false);
  const [overlapping, setOverlapping] = useState(false);
  const intersecting = useRef(new Map<Element, boolean>());

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Step aside while the contact form or footer is on screen: the CTA would just repeat them.
  useEffect(() => {
    const targets = [document.getElementById("contact"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el !== null
    );
    const seen = intersecting.current;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      setOverlapping([...seen.values()].some(Boolean));
    });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const visible = pastHero && !overlapping;

  return (
    <a
      href="#contact"
      aria-label="Book a Call"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "group fixed bottom-6 right-6 z-50 inline-flex items-center gap-3 rounded-full border border-white/10 bg-[hsl(228_35%_7%/0.85)] py-2 pl-2 pr-5 text-sm font-medium shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-500 hover:border-primary/40",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      )}
    >
      <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105">
        <Phone className="size-3.5" />
      </span>
      Book a Call
    </a>
  );
};

export default FloatingCTA;
