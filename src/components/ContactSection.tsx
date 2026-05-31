import { useRef, useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mzdwwkda";

const services = [
  "Web Development",
  "Mobile Engineering",
  "Backend & APIs",
  "UI/UX Design",
  "Motion Graphics",
  "Content Writing",
  "Cloud & DevOps",
  "AI & ML Integration",
  "Other",
];

const ContactSection = () => {
  const ref = useScrollFadeIn();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: "", email: "", service: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot: if a bot filled the hidden field, fake success and skip the request.
    if (honeypotRef.current?.value) {
      setStatus("sent");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const inputClass =
    "w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-primary";

  return (
    <section className="py-32 relative circuit-bg" id="contact">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref} className="max-w-2xl mx-auto">
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// CONTACT</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Start Your <span className="text-gradient">Project.</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            Tell us what you need. We'll get back within 24 hours.
          </p>

          {status === "sent" ? (
            <div className="glass-card p-12 text-center" role="status" aria-live="polite">
              <div className="text-4xl mb-4" aria-hidden="true">✓</div>
              <h3 className="text-xl font-semibold mb-2">Message Received</h3>
              <p className="text-muted-foreground font-mono-dev text-sm">We'll be in touch within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} aria-busy={status === "sending"} className="glass-card p-8 md:p-10 flex flex-col gap-5">
              {/* Honeypot — hidden from users, catches bots */}
              <input
                ref={honeypotRef}
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <div className="grid md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-name" className="font-mono-dev text-xs text-muted-foreground">NAME</label>
                  <input id="contact-name" name="name" required autoComplete="name" placeholder="John Doe" value={form.name} onChange={handleChange} className={inputClass} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-email" className="font-mono-dev text-xs text-muted-foreground">EMAIL</label>
                  <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="john@company.com" value={form.email} onChange={handleChange} className={inputClass} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-service" className="font-mono-dev text-xs text-muted-foreground">SERVICE NEEDED</label>
                <select id="contact-service" name="service" required value={form.service} onChange={handleChange} className={inputClass + " cursor-pointer"}>
                  <option value="" disabled>Select a service…</option>
                  {services.map((s) => (
                    <option key={s} value={s} className="bg-card">{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-message" className="font-mono-dev text-xs text-muted-foreground">MESSAGE</label>
                <textarea id="contact-message" name="message" required rows={5} placeholder="Describe your project, goals, and timeline…" value={form.message} onChange={handleChange} className={inputClass + " resize-none"} />
              </div>

              <p className="sr-only" role="status" aria-live="polite">
                {status === "sending" ? "Sending your message" : ""}
              </p>
              {status === "error" && (
                <p className="text-destructive font-mono-dev text-xs" role="alert">
                  Something went wrong. Please try again or email us directly.
                </p>
              )}

              <button type="submit" disabled={status === "sending"} className="glow-btn self-end gap-2 flex items-center disabled:opacity-60 disabled:cursor-not-allowed">
                {status === "sending" ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                ) : (
                  <>Send Message <Send className="w-4 h-4" /></>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
