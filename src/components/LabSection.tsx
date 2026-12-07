import { motion } from "framer-motion";
import { MessageSquare, MoonStar, Shield } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";
import SpotlightCard from "./shared/SpotlightCard";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const rahbarFeatures = ["AI answers", "Quran & Hadith", "Salat & Qibla", "Scholar sessions", "Bangla · English"];

const ventures = [
  {
    icon: Shield,
    tag: "Secure Architecture",
    title: "NextGen Fintech",
    body: "A peer-to-peer financial transfer protocol built for speed and security.",
  },
  {
    icon: MessageSquare,
    tag: "Joint Venture",
    title: "Nexus SMS Gateway",
    body: "Enterprise-grade messaging infrastructure co-developed for high-volume delivery.",
  },
];

const LabSection = () => (
  <section className="section" id="lab">
    <div className="shell">
      <SectionHeader
        index="07"
        eyebrow="Our ventures"
        title={
          <>
            Built at <Accent>Shafix.</Accent>
          </>
        }
        description="Products we incubate in-house — where we push our own stack the hardest."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Featured venture */}
        <Reveal className="md:row-span-2">
          <SpotlightCard className="surface relative flex h-full min-h-[440px] flex-col justify-between overflow-hidden p-8 md:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,rgba(92,235,197,0.14),transparent_70%)]" />
            <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 opacity-70" />

            <div className="relative">
              <div className="mb-12 flex flex-wrap items-center gap-3">
                <span className="icon-tile size-12">
                  <MoonStar />
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary">
                  <span className="live-dot" /> Launching Soon — 90% Ready
                </span>
              </div>
              <h3 className="text-3xl font-medium tracking-[-0.035em] md:text-5xl">Rahbar Pro</h3>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                An Islamic companion app with ethical, referenced AI answers — plus Quran, hadith, salat times, Qibla and
                one-to-one sessions with verified scholars.
              </p>
              <ul className="mt-7 flex flex-wrap gap-2" aria-label="Rahbar Pro features">
                {rahbarFeatures.map((f) => (
                  <li key={f} className="chip">
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-12 rounded-2xl border border-white/[0.08] bg-black/30 p-5 font-mono text-xs backdrop-blur">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {">"} Status: API live · Play Store release prep<span className="cursor-blink text-primary">_</span>
                </span>
                <span className="text-primary">90%</span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="progress-shimmer h-full rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: "90%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: EASE }}
                />
              </div>
            </div>
          </SpotlightCard>
        </Reveal>

        {ventures.map((v, i) => (
          <Reveal key={v.title} delay={0.08 + i * 0.08}>
            <SpotlightCard className="surface h-full p-8">
              <div className="mb-10 flex items-center gap-3">
                <span className="icon-tile">
                  <v.icon />
                </span>
                <span className="chip">{v.tag}</span>
              </div>
              <h3 className="text-2xl font-medium tracking-[-0.03em]">{v.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{v.body}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default LabSection;
