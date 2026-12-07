import { Star } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";
import SpotlightCard from "./shared/SpotlightCard";

const testimonials = [
  {
    name: "Ahmed R.",
    role: "CEO, FinTech Startup",
    quote: "Shafix Lab delivered our MVP in 6 weeks. The code quality and architecture were beyond what we expected from any agency.",
    stars: 5,
  },
  {
    name: "Sarah K.",
    role: "Product Manager, SaaS Co.",
    quote: "Their UI/UX team completely transformed our dashboard. User retention went up 40% after the redesign.",
    stars: 5,
  },
  {
    name: "Omar T.",
    role: "Founder, E-commerce Brand",
    quote: "The motion graphics they produced for our launch campaign got us 2M+ views. Absolutely cinematic quality.",
    stars: 5,
  },
  {
    name: "Nadia M.",
    role: "Marketing Director",
    quote: "Content strategy and SEO copy from Shafix Lab tripled our organic traffic in 3 months. Exceptional work.",
    stars: 5,
  },
];

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .replace(/[^A-Za-z]/g, "");

const Stars = ({ count }: { count: number }) => (
  <div className="flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
    {Array.from({ length: count }).map((_, i) => (
      <Star key={`star-${i}`} className="size-3.5 fill-primary text-primary" />
    ))}
  </div>
);

const Author = ({ name, role }: { name: string; role: string }) => (
  <figcaption className="flex items-center gap-3">
    <span className="grid size-10 place-items-center rounded-full border border-white/10 bg-gradient-to-b from-white/15 to-white/[0.03] font-mono text-xs">
      {initialsOf(name)}
    </span>
    <span>
      <span className="block text-sm font-medium">{name}</span>
      <span className="block font-mono text-[11px] text-muted-foreground">{role}</span>
    </span>
  </figcaption>
);

const TestimonialsSection = () => {
  const [featured, ...rest] = testimonials;

  return (
    <section className="section" id="testimonials">
      <div className="shell">
        <SectionHeader
          index="07"
          eyebrow="Testimonials"
          title={
            <>
              Clients <Accent>trust us.</Accent>
            </>
          }
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SpotlightCard className="surface relative h-full overflow-hidden">
              <figure className="flex h-full flex-col p-8 md:p-12">
                <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl" />
                <span aria-hidden="true" className="relative font-serif text-8xl leading-[0.6] text-primary/70">
                  “
                </span>
                <blockquote className="relative mt-10 flex-1 text-balance text-2xl font-medium leading-[1.35] tracking-[-0.02em] md:text-[2rem]">
                  {featured.quote}
                </blockquote>
                <div className="relative mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6">
                  <Author name={featured.name} role={featured.role} />
                  <Stars count={featured.stars} />
                </div>
              </figure>
            </SpotlightCard>
          </Reveal>

          <div className="flex flex-col gap-4 lg:col-span-5">
            {rest.map((t, i) => (
              <Reveal key={t.name} delay={0.08 + i * 0.08} className="flex-1">
                <SpotlightCard className="surface h-full">
                  <figure className="flex h-full flex-col gap-5 p-7">
                    <Stars count={t.stars} />
                    <blockquote className="flex-1 leading-relaxed text-foreground/90">“{t.quote}”</blockquote>
                    <Author name={t.name} role={t.role} />
                  </figure>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
