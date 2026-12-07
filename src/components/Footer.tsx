import { ArrowUp, ArrowUpRight, Github, Linkedin, Mail, MapPin, Twitter } from "lucide-react";
import Logo from "./Logo";

const serviceLinks = [
  "Web Development", "Mobile Engineering", "Backend & APIs",
  "UI/UX Design", "Motion Graphics", "Content Writing",
  "Cloud & DevOps", "AI & ML Integration",
];

const companyLinks = [
  { label: "Philosophy", href: "#about" },
  { label: "AI Workflow", href: "#ai" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Team", href: "#team" },
  { label: "Lab", href: "#lab" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { Icon: Github, href: "#", label: "GitHub" },
  { Icon: Linkedin, href: "#", label: "LinkedIn" },
  { Icon: Twitter, href: "#", label: "Twitter / X" },
];

const Footer = () => (
  <footer className="relative overflow-hidden border-t border-white/[0.06] pt-24">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

    <div className="shell">
      <div className="grid gap-12 md:grid-cols-12">
        {/* Brand */}
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 font-mono text-xs text-muted-foreground">Engineering the X-factor.</p>
          <p className="mt-2 text-sm text-foreground/80">AI-assisted digital agency. Human-led, AI-accelerated.</p>
          <div className="mt-8 flex flex-col gap-3 text-sm text-muted-foreground">
            <a href="mailto:hello@shafixlab.com" className="inline-flex items-center gap-2.5 transition-colors hover:text-primary">
              <Mail className="size-4" /> hello@shafixlab.com
            </a>
            <span className="inline-flex items-center gap-2.5">
              <MapPin className="size-4" /> Remote — Worldwide
            </span>
          </div>
          <div className="mt-8 flex items-center gap-2">
            {socials.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                rel="noopener noreferrer"
                className="grid size-10 place-items-center rounded-full border border-white/10 text-muted-foreground transition-colors duration-300 hover:border-white/25 hover:text-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Services */}
        <div className="md:col-span-3">
          <p className="eyebrow mb-6">Services</p>
          <ul className="flex flex-col gap-3">
            {serviceLinks.map((s) => (
              <li key={s}>
                <a href="#services" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div className="md:col-span-2">
          <p className="eyebrow mb-6">Company</p>
          <ul className="flex flex-col gap-3">
            {companyLinks.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="md:col-span-3">
          <p className="eyebrow mb-6">Ready to build?</p>
          <p className="mb-7 text-sm leading-relaxed text-muted-foreground">
            Have a project in mind? Let's talk. We respond within 24 hours.
          </p>
          <a href="#contact" className="btn-primary h-11 px-6 text-sm">
            Get in touch <ArrowUpRight />
          </a>
        </div>
      </div>
    </div>

    {/* Oversized wordmark */}
    <div aria-hidden="true" className="pointer-events-none mt-20 select-none overflow-hidden text-center">
      <span className="block translate-y-[18%] bg-gradient-to-b from-white/[0.11] to-transparent bg-clip-text text-[17.5vw] font-semibold leading-[0.85] tracking-[-0.065em] text-transparent">
        Shafix Lab
      </span>
    </div>

    <div className="relative border-t border-white/[0.06] bg-background">
      <div className="shell flex flex-col items-center justify-between gap-4 py-7 md:flex-row">
        <p className="font-mono text-xs text-muted-foreground">© 2026 Shafix Lab. All Rights Reserved.</p>
        <p className="font-mono text-xs text-muted-foreground">Designed in the void. Built for the world.</p>
        <a href="#top" className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
          Back to top <ArrowUp className="size-3.5" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
