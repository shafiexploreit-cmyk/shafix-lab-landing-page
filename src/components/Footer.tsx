import { Github, Linkedin, Twitter, Mail, MapPin } from "lucide-react";

const Footer = () => {
  const serviceLinks = [
    "Web Development", "Mobile Engineering", "Backend & APIs",
    "UI/UX Design", "Motion Graphics", "Content Writing",
    "Cloud & DevOps", "AI & ML Integration",
  ];

  const companyLinks = [
    { label: "Philosophy", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "Team", href: "#team" },
    { label: "Lab", href: "#lab" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <footer className="border-t border-border pt-20 pb-10">
      <div className="container mx-auto px-6 lg:px-16">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-1">
            <h3 className="text-xl font-bold mb-2">
              Shafix<span className="text-gradient"> Lab</span>
            </h3>
            <p className="font-mono-dev text-xs text-muted-foreground mb-6">Engineering the X-factor.</p>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <a href="mailto:hello@shafixlab.com" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Mail className="w-4 h-4" /> hello@shafixlab.com
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Remote — Worldwide
              </span>
            </div>
            <div className="flex items-center gap-3 mt-6">
              {[
                { Icon: Github, href: "#", label: "GitHub" },
                { Icon: Linkedin, href: "#", label: "LinkedIn" },
                { Icon: Twitter, href: "#", label: "Twitter / X" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg glass-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all duration-300"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <p className="font-mono-dev text-xs text-primary mb-5 tracking-widest">SERVICES</p>
            <ul className="flex flex-col gap-3">
              {serviceLinks.map((s) => (
                <li key={s}>
                  <a href="#services" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="font-mono-dev text-xs text-primary mb-5 tracking-widest">COMPANY</p>
            <ul className="flex flex-col gap-3">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <div>
            <p className="font-mono-dev text-xs text-primary mb-5 tracking-widest">READY TO BUILD?</p>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Have a project in mind? Let's talk. We respond within 24 hours.
            </p>
            <a href="#contact" className="glow-btn text-sm">
              Get in Touch →
            </a>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono-dev text-xs text-muted-foreground">
            © 2026 Shafix Lab. All Rights Reserved.
          </p>
          <p className="font-mono-dev text-xs text-muted-foreground">
            Designed in the void. Built for the world.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
