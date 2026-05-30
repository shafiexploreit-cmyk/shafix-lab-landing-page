import { Github, Linkedin } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const team = [
  {
    name: "Shafi",
    role: "Founder & Lead Engineer",
    bio: "Full-stack architect with a passion for scalable systems and clean code.",
    initials: "SH",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "UI/UX Designer",
    role: "Design Lead",
    bio: "Crafting research-driven interfaces that balance beauty with usability.",
    initials: "UX",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "Motion Artist",
    role: "Motion & Brand",
    bio: "Bringing brands to life through animation, video, and visual storytelling.",
    initials: "MA",
    links: { github: "#", linkedin: "#" },
  },
  {
    name: "Content Strategist",
    role: "Content & SEO",
    bio: "Turning complex ideas into compelling copy that ranks and converts.",
    initials: "CS",
    links: { github: "#", linkedin: "#" },
  },
];

const TeamSection = () => {
  const ref = useScrollFadeIn();

  return (
    <section className="py-32 relative" id="team">
      <div className="container mx-auto px-6 lg:px-16">
        <div ref={ref}>
          <p className="font-mono-dev text-sm tracking-widest text-primary mb-4 text-center">// THE TEAM</p>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Built by <span className="text-gradient">Experts.</span>
          </h2>
          <p className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">
            A tight-knit team of engineers, designers, and creatives — all under one roof.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.name} className="glass-card-hover p-7 flex flex-col items-center text-center group">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mb-5 transition-all duration-300 group-hover:scale-110"
                  style={{ background: "rgba(100,240,200,0.15)", color: "hsl(var(--primary))" }}
                >
                  {member.initials}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{member.name}</h3>
                <p className="font-mono-dev text-xs text-primary mb-3">{member.role}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-5">{member.bio}</p>
                <div className="flex gap-3 mt-auto">
                  <a href={member.links.github} aria-label={`${member.name} on GitHub`} rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Github className="w-4 h-4" />
                  </a>
                  <a href={member.links.linkedin} aria-label={`${member.name} on LinkedIn`} rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
