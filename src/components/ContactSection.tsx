import { useRef, useState } from "react";
import { ArrowRight, Check, Loader2, Mail, MapPin } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import { Eyebrow } from "./shared/SectionHeader";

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

const nextSteps = [
  { n: "01", title: "Tell us about your project", body: "A few lines on goals, scope and timeline is plenty." },
  { n: "02", title: "We reply within 24 hours", body: "Straight from the team, with clear next steps." },
  { n: "03", title: "Discovery call & proposal", body: "We map the build, then send a plan and estimate." },
];

const emptyForm = { name: "", email: "", service: "", message: "" };

const ContactSection = () => {
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(emptyForm);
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

  const resetForm = () => {
    setForm(emptyForm);
    setStatus("idle");
  };

  return (
    <section className="section overflow-hidden" id="contact">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(92,235,197,0.08),transparent)]"
      />
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left: pitch + what happens next */}
        <Reveal className="lg:col-span-5">
          <Eyebrow index="09">Contact</Eyebrow>
          <h2 className="h2 mt-6">
            Start your <Accent>project.</Accent>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Tell us what you need. We'll get back within 24 hours.
          </p>

          <ol className="mt-12 space-y-6">
            {nextSteps.map((step) => (
              <li key={step.n} className="flex gap-5">
                <span className="font-mono text-xs text-primary">{step.n}</span>
                <div>
                  <p className="font-medium">{step.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-8 text-sm">
            <a href="mailto:hello@shafixlab.com" className="inline-flex items-center gap-3 text-foreground/90 transition-colors hover:text-primary">
              <Mail className="size-4 text-muted-foreground" /> hello@shafixlab.com
            </a>
            <span className="inline-flex items-center gap-3 text-muted-foreground">
              <MapPin className="size-4" /> Remote — Worldwide
            </span>
          </div>
        </Reveal>

        {/* Right: form */}
        <Reveal delay={0.1} className="lg:col-span-7">
          {status === "sent" ? (
            <div className="surface flex min-h-[520px] flex-col items-center justify-center p-12 text-center" role="status" aria-live="polite">
              <span className="grid size-14 place-items-center rounded-full bg-primary/15 text-primary" aria-hidden="true">
                <Check className="size-6" strokeWidth={2.5} />
              </span>
              <h3 className="mt-6 text-2xl font-medium tracking-[-0.02em]">Message received</h3>
              <p className="mt-2 text-muted-foreground">We'll be in touch within 24 hours.</p>
              <button type="button" onClick={resetForm} className="btn-ghost mt-8 h-11 px-6 text-sm">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} aria-busy={status === "sending"} className="surface flex flex-col gap-7 p-6 md:p-10">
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

              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2.5">
                  <label htmlFor="contact-name" className="field-label">
                    Name
                  </label>
                  <input id="contact-name" name="name" required autoComplete="name" placeholder="John Doe" value={form.name} onChange={handleChange} className="input-field" />
                </div>
                <div className="flex flex-col gap-2.5">
                  <label htmlFor="contact-email" className="field-label">
                    Email
                  </label>
                  <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="john@company.com" value={form.email} onChange={handleChange} className="input-field" />
                </div>
              </div>

              <fieldset>
                <legend className="field-label mb-3">Service needed</legend>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <label key={s} className="cursor-pointer">
                      <input
                        type="radio"
                        name="service"
                        value={s}
                        required
                        checked={form.service === s}
                        onChange={handleChange}
                        className="peer sr-only"
                      />
                      <span className="inline-flex rounded-full border border-white/10 bg-white/[0.02] px-4 py-2 text-sm text-muted-foreground transition-all duration-200 hover:border-white/25 hover:text-foreground peer-checked:border-primary/60 peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                        {s}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-2.5">
                <label htmlFor="contact-message" className="field-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Describe your project, goals, and timeline…"
                  value={form.message}
                  onChange={handleChange}
                  className="input-field h-auto resize-none py-3"
                />
              </div>

              <p className="sr-only" role="status" aria-live="polite">
                {status === "sending" ? "Sending your message" : ""}
              </p>
              {status === "error" && (
                <p className="font-mono text-xs text-destructive" role="alert">
                  Something went wrong. Please try again or email us directly.
                </p>
              )}

              <div className="flex flex-col-reverse items-start justify-between gap-5 border-t border-white/[0.06] pt-7 sm:flex-row sm:items-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Avg. reply: under 24 hours</p>
                <button type="submit" disabled={status === "sending"} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                  {status === "sending" ? (
                    <>
                      <Loader2 className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send message <ArrowRight />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
};

export default ContactSection;
