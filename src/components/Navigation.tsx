import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const menuItems = [
    { title: "PHILOSOPHY", href: "#about" },
    { title: "SERVICES", href: "#services" },
    { title: "PROCESS", href: "#process" },
    { title: "TEAM", href: "#team" },
    { title: "LAB", href: "#lab" },
    { title: "CONTACT", href: "#contact" },
  ];

  const menuVariants = {
    closed: {
      opacity: 0,
      y: "-100%",
      transition: {
        duration: 0.5,
        ease: [0.76, 0, 0.24, 1], // Custom easing for smooth reveal
      },
    },
    open: {
      opacity: 1,
      y: "0%",
      transition: {
        duration: 0.5,
        ease: [0.76, 0, 0.24, 1],
      },
    },
  };

  const itemVariants = {
    closed: { opacity: 0, y: 20 },
    open: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.3 + i * 0.1, // Staggered reveal
        duration: 0.4,
        ease: "easeOut",
      },
    }),
  };

  return (
    <>
      {/* Fixed Top Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 lg:px-16 pointer-events-none">
        {/* Logo */}
        <div className="pointer-events-auto">
          <a href="/" aria-label="Shafix Lab — Home" className="font-mono-dev text-sm tracking-widest text-primary font-bold uppercase hover:text-white transition-colors">
            Shafix Lab_
          </a>
        </div>

        {/* Menu Toggle Button */}
        <div className="pointer-events-auto">
          <button
            onClick={toggleMenu}
            className="group flex items-center gap-2 px-4 py-2 bg-background/50 backdrop-blur-md border border-white/10 rounded-full hover:border-primary/50 transition-all duration-300"
            aria-label="Toggle Menu"
          >
            <span className="font-mono-dev text-xs uppercase hidden sm:block group-hover:text-primary transition-colors">
              {isOpen ? "Close" : "Menu"}
            </span>
            <div className="relative w-5 h-5 flex items-center justify-center">
               <AnimatePresence mode="wait">
                {isOpen ? (
                  <motion.div
                    key="close"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-5 h-5 text-primary" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ scale: 0, rotate: 90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: -90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-5 h-5 text-white group-hover:text-primary transition-colors" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </button>
        </div>
      </nav>

      {/* Fullscreen Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 bg-background flex flex-col items-center justify-center"
          >
            {/* Background elements for texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
                backgroundImage: `radial-gradient(circle at center, hsl(var(--primary)) 1px, transparent 1px)`,
                backgroundSize: '40px 40px'
            }} />

            <div className="flex flex-col gap-8 text-center">
              {menuItems.map((item, i) => (
                <motion.div
                  key={item.title}
                  custom={i}
                  variants={itemVariants}
                  className="overflow-hidden"
                >
                  <a
                    href={item.href}
                    onClick={toggleMenu}
                    className="block text-5xl md:text-7xl font-bold tracking-tight hover:text-primary transition-colors duration-300 group relative"
                  >
                    <span className="relative z-10">{item.title}</span>
                    {/* Glitch/Hover effect could be added here, currently just color shift */}
                    <span className="absolute left-0 top-0 text-primary opacity-0 group-hover:opacity-20 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 select-none pointer-events-none">
                        {item.title}
                    </span>
                  </a>
                </motion.div>
              ))}
            </div>

            {/* Bottom Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.8 } }}
              className="absolute bottom-10 text-center font-mono-dev text-xs text-muted-foreground"
            >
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
