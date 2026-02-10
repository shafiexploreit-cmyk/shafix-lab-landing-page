import { Github, Linkedin, Twitter } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-16 border-t border-border" id="contact">
      <div className="container mx-auto px-6 lg:px-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-1">
              Shafix<span className="text-gradient"> Lab</span>
            </h3>
            <p className="font-mono-dev text-xs text-muted-foreground">Engineering the X-factor.</p>
          </div>

          <div className="flex items-center gap-4">
            {[Github, Linkedin, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-10 h-10 rounded-lg glass-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all duration-300"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="font-mono-dev text-xs text-muted-foreground">
            © 2026 Shafix Lab. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
