import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const menuItems = [
  { title: "PHILOSOPHY", href: "#about" },
  { title: "SERVICES", href: "#services" },
  { title: "PROCESS", href: "#process" },
  { title: "TEAM", href: "#team" },
  { title: "LAB", href: "#lab" },
  { title: "CONTACT", href: "#contact" },
];

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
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

  // Lock body scroll, Escape to close, and focus management while open
  useEffect(() => {
    if (!isOpen) return;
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
      toggleRef.current?.focus();
    };
  }, [isOpen]);

  const menuVariants = {
    closed: { opacity: 0, y: "-100%", transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } },
    open: { opacity: 1, y: "0%", transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } },
  };

  const itemVariants = {
    closed: { opacity: 0, y: 20 },
    open: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: 0.3 + i * 0.1, duration: 0.4, ease: "easeOut" },
    }),
  };

  return (
    <>
      {/* Reading progress bar */}
      <div
        className="fixed top-0 left-0 right-0 z-[60] h-0.5 origin-left bg-primary"
        style={{ transform: `scaleX(${progress / 100})` }}
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      />

      {/* Fixed Top Bar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 lg:px-16 transition-colors duration-300 ${
          scrolled && !isOpen ? "bg-background/70 backdrop-blur-md border-b border-white/5" : ""
        }`}
        aria-label="Primary"
      >
        <a
          href="/"
          aria-label="Shafix Lab — Home"
          className="font-mono-dev text-sm tracking-widest text-primary font-bold uppercase hover:text-white transition-colors"
        >
          Shafix Lab_
        </a>

        <button
          ref={toggleRef}
          onClick={toggleMenu}
          className="group flex items-center gap-2 px-4 py-2 bg-background/50 backdrop-blur-md border border-white/10 rounded-full hover:border-primary/50 transition-all duration-300"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="primary-menu"
        >
          <span className="font-mono-dev text-xs uppercase hidden sm:block group-hover:text-primary transition-colors">
            {isOpen ? "Close" : "Menu"}
          </span>
          <div className="relative w-5 h-5 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div key="close" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }} transition={{ duration: 0.2 }}>
                  <X className="w-5 h-5 text-primary" />
                </motion.div>
              ) : (
                <motion.div key="menu" initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: -90 }} transition={{ duration: 0.2 }}>
                  <Menu className="w-5 h-5 text-white group-hover:text-primary transition-colors" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </button>
      </nav>

      {/* Fullscreen Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="primary-menu"
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 bg-background flex flex-col items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(circle at center, hsl(var(--primary)) 1px, transparent 1px)`,
                backgroundSize: "40px 40px",
              }}
            />

            <ul className="flex flex-col gap-8 text-center list-none">
              {menuItems.map((item, i) => (
                <motion.li key={item.title} custom={i} variants={itemVariants} className="overflow-hidden">
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={item.href}
                    onClick={closeMenu}
                    className="block text-5xl md:text-7xl font-bold tracking-tight hover:text-primary focus-visible:text-primary transition-colors duration-300 group relative"
                  >
                    <span className="relative z-10">{item.title}</span>
                    <span className="absolute left-0 top-0 text-primary opacity-0 group-hover:opacity-20 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 select-none pointer-events-none" aria-hidden="true">
                      {item.title}
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.8 } }} className="absolute bottom-10 text-center font-mono-dev text-xs text-muted-foreground">
              <p>DESIGNED IN THE VOID</p>
              <p className="mt-2">© 2026 SHAFIX LAB</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;
