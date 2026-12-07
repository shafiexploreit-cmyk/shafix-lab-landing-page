import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { cn } from "@/lib/utils";

const menuItems = [
  { title: "Philosophy", href: "#about" },
  { title: "AI Workflow", href: "#ai" },
  { title: "Services", href: "#services" },
  { title: "Process", href: "#process" },
  { title: "Team", href: "#team" },
  { title: "Lab", href: "#lab" },
  { title: "Contact", href: "#contact" },
];

// The desktop bar has a dedicated "Start a project" button, so Contact is left out of the links.
const desktopItems = menuItems.filter((item) => item.href !== "#contact");

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const toggleMenu = () => setIsOpen((v) => !v);
  const closeMenu = () => setIsOpen(false);

  // Scroll-aware backdrop + reading progress
  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 24);
      setProgress(height > 0 ? (top / height) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link of the section in the middle of the viewport.
  // Every section is observed (not only linked ones) so the highlight clears between linked sections.
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // The overlay is mobile-only: close it if the viewport grows to desktop width
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mql.matches && setIsOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Lock body scroll, Escape to close, and focus management while open
  useEffect(() => {
    if (!isOpen) return;
    const toggle = toggleRef.current;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKeyDown);
      toggle?.focus();
    };
  }, [isOpen]);

  return (
    <>
      {/* Reading progress bar */}
      <div
        className="fixed inset-x-0 top-0 z-[60] h-px origin-left"
        style={{
          transform: `scaleX(${progress / 100})`,
          background: "linear-gradient(90deg, rgba(var(--primary-rgb),0.2), hsl(var(--primary)), #a5f3fc)",
        }}
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      />

      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:pt-5">
        <nav
          aria-label="Primary"
          className={cn(
            "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border pl-4 pr-2 transition-all duration-500 md:pl-5",
            scrolled && !isOpen
              ? "border-white/10 bg-[hsl(228_40%_5%/0.72)] shadow-[0_12px_40px_-16px_rgba(0,0,0,0.7)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          )}
        >
          <a href="#top" aria-label="Shafix Lab — Home" className="rounded-lg">
            <Logo />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {desktopItems.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative isolate block rounded-full px-4 py-2 text-sm transition-colors duration-300",
                      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full border border-white/[0.08] bg-white/[0.06]"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    {item.title}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a href="#contact" className="btn-primary hidden h-10 px-5 text-sm sm:inline-flex">
              Start a project <ArrowUpRight />
            </a>

            <button
              ref={toggleRef}
              onClick={toggleMenu}
              className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-md transition-colors duration-300 hover:border-white/25 lg:hidden"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="primary-menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.span key="close" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }} transition={{ duration: 0.2 }}>
                    <X className="size-[18px] text-primary" />
                  </motion.span>
                ) : (
                  <motion.span key="menu" initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: -90 }} transition={{ duration: 0.2 }}>
                    <Menu className="size-[18px]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </header>

      {/* Fullscreen menu overlay (mobile + tablet) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="primary-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background/95 backdrop-blur-2xl lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div aria-hidden="true" className="hero-aurora opacity-60" />

            <ul className="relative mt-28 flex flex-col px-6">
              {menuItems.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.05, duration: 0.5, ease: EASE }}
                  className="border-b border-white/[0.06]"
                >
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={item.href}
                    onClick={closeMenu}
                    className="flex items-baseline justify-between py-5 text-4xl font-medium tracking-[-0.03em] text-foreground/90 transition-colors duration-300 hover:text-primary focus-visible:text-primary"
                  >
                    <span>{item.title}</span>
                    <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45 } }}
              className="relative mt-auto px-6 pb-10 pt-12"
            >
              <a href="mailto:hello@shafixlab.com" className="text-lg text-foreground/90 hover:text-primary">
                hello@shafixlab.com
              </a>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                © 2026 Shafix Lab · Designed in the void
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;
