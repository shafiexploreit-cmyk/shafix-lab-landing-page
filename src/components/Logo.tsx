import { cn } from "@/lib/utils";

/** Shafix Lab wordmark with the crossed "X" mark. */
const Logo = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex items-center gap-2.5", className)}>
    <span className="grid size-8 place-items-center rounded-[10px] border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
        <path d="M5.5 5.5l13 13" stroke="hsl(var(--primary))" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M18.5 5.5l-13 13" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className="text-foreground/90" />
      </svg>
    </span>
    <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
      Shafix<span className="font-normal text-muted-foreground"> Lab</span>
    </span>
  </span>
);

export default Logo;
