import { Github, Linkedin } from "lucide-react";
import Reveal from "./shared/Reveal";
import Accent from "./shared/Accent";
import SectionHeader from "./shared/SectionHeader";
import SpotlightCard from "./shared/SpotlightCard";
import { cn } from "@/lib/utils";

const team = [
  {
    name: "Shafi",
    role: "Founder & Lead Engineer",
    bio: "Full-stack architect with a passion for scalable systems and clean code.",
    initials: "SH",
    tint: "from-emerald-300/30 to-teal-500/5",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "UI/UX Designer",
    role: "Design Lead",
    bio: "Crafting research-driven interfaces that balance beauty with usability.",
    initials: "UX",
    tint: "from-sky-300/30 to-indigo-500/5",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "Motion Artist",
    role: "Motion & Brand",
    bio: "Bringing brands to life through animation, video, and visual storytelling.",
    initials: "MA",
    tint: "from-violet-300/30 to-fuchsia-500/5",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "Content Strategist",
    role: "Content & SEO",
    bio: "Turning complex ideas into compelling copy that ranks and converts.",
    initials: "CS",
    tint: "from-amber-200/30 to-orange-500/5",
    links: { github: "#", linkedin: "#" },
  },
];

const TeamSection = () => (
  <section className="section" id="team">
    <div className="shell">
      <SectionHeader
        index="06"
        eyebrow="The team"
        title={
          <>
            Built by <Accent>experts.</Accent>
          </>
        }
        description="A tight-knit team of engineers, designers, and creatives — all under one roof."
      />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((member, i) => (
          <li key={member.name}>
            <Reveal delay={i * 0.08} className="h-full">
              <SpotlightCard className="surface flex h-full flex-col p-7">
                <div
                  className={cn(
                    "mb-10 grid size-16 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br text-lg font-semibold tracking-tight shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
                    member.tint
                  )}
                >
                  {member.initials}
                </div>
                <h3 className="text-lg font-medium tracking-[-0.02em]">{member.name}</h3>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-primary">{member.role}</p>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
                <div className="mt-7 flex gap-2 border-t border-white/[0.06] pt-5">
                  <a
                    href={member.links.github}
                    aria-label={`${member.name} on GitHub`}
                    rel="noopener noreferrer"
                    className="grid size-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition-colors hover:border-white/25 hover:text-foreground"
                  >
                    <Github className="size-4" />
                  </a>
                  <a
                    href={member.links.linkedin}
                    aria-label={`${member.name} on LinkedIn`}
                    rel="noopener noreferrer"
                    className="grid size-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition-colors hover:border-white/25 hover:text-foreground"
                  >
                    <Linkedin className="size-4" />
                  </a>
                </div>
              </SpotlightCard>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default TeamSection;
