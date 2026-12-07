import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const showcaseItems = [
  { label: "Web Development", done: true },
  { label: "UI/UX Design", done: true },
  { label: "Motion Graphics", done: true },
  { label: "Cloud & DevOps", done: false },
  { label: "AI Integration", done: false },
];

const crew = ["SH", "UX", "MA", "CS"];

/** "Current build" sprint card: shows the team and the AI copilot working side by side. */
const BuildCard = ({ className }: { className?: string }) => {
  const firstPending = showcaseItems.findIndex((s) => !s.done);

  return (
    <div className={cn("relative", className)}>
      <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(92,235,197,0.14),transparent)] blur-2xl" />

      <div className="relative h-full rounded-[28px] bg-gradient-to-b from-white/20 via-white/[0.06] to-white/[0.02] p-px shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="h-full rounded-[27px] bg-[hsl(228_35%_6%/0.9)] p-6 backdrop-blur-xl">
          {/* Window chrome */}
          <div className="mb-7 flex items-center justify-between">
            <div className="flex gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2.5 rounded-full bg-white/10" />
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">sprint.shafix</span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-primary">
              <span className="live-dot" /> Live
            </span>
          </div>

          <p className="eyebrow mb-2">Current build</p>
          <h3 className="mb-6 text-xl font-medium tracking-[-0.02em]">Full-Stack Product Sprint</h3>

          <ul className="space-y-1">
            {showcaseItems.map((item, i) => {
              const inProgress = i === firstPending;
              return (
                <li key={item.label} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", inProgress && "bg-white/[0.035]")}>
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full",
                      item.done ? "bg-primary/15 text-primary" : inProgress ? "border border-primary/40" : "border border-white/10"
                    )}
                  >
                    {item.done && <Check className="size-3" strokeWidth={3} />}
                    {inProgress && <span className="size-1.5 animate-pulse rounded-full bg-primary" />}
                  </span>
                  <span className={cn("text-sm", item.done || inProgress ? "text-foreground" : "text-muted-foreground")}>{item.label}</span>
                  <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {item.done ? "Done" : inProgress ? "In progress" : "Queued"}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.06] px-3 py-2.5">
            <Sparkles className="size-4 shrink-0 text-primary" />
            <span className="text-sm text-foreground">AI copilot</span>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-primary">Writing tests…</span>
          </div>

          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <div className="mb-2.5 flex justify-between font-mono text-[11px]">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-primary">60%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="progress-shimmer h-full rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: "60%" }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 1.6, ease: EASE }}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="flex -space-x-2" aria-hidden="true">
              {crew.map((c) => (
                <span
                  key={c}
                  className="grid size-7 place-items-center rounded-full border-2 border-[hsl(228_35%_6%)] bg-gradient-to-b from-white/20 to-white/5 font-mono text-[9px] text-foreground"
                >
                  {c}
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">Core team + AI copilot</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuildCard;
