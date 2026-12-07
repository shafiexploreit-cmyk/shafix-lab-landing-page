import { useId } from "react";
import { cn } from "@/lib/utils";

const GAP = "#0e1320"; // matches the tile, so the gaps read as depth
const RING = "#f1f3f8";

/** The orbit mark: the AI core with a service riding its orbit. Same drawing as public/favicon.svg. */
export const OrbitMark = ({ className }: { className?: string }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="6 6 52 52" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-core`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#d7fff3" />
          <stop offset="0.45" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="#1a9d7a" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="33" r="11.6" />
        </clipPath>
      </defs>
      <ellipse cx="32" cy="33" rx="24" ry="6.5" transform="rotate(-28 32 33)" stroke={RING} strokeWidth="3.4" />
      <circle cx="32" cy="33" r="11.6" fill={GAP} />
      <circle cx="32" cy="33" r="10" fill={`url(#${id}-core)`} />
      <g transform="rotate(-28 32 33)" strokeLinecap="round">
        <path d="M8 33A24 6.5 0 0 0 56 33" stroke={GAP} strokeWidth="6.2" clipPath={`url(#${id}-clip)`} />
        <path d="M8 33A24 6.5 0 0 0 56 33" stroke={RING} strokeWidth="3.4" />
      </g>
      <circle cx="46.27" cy="20.68" r="6" fill={GAP} />
      <circle cx="46.27" cy="20.68" r="4.5" fill={RING} />
    </svg>
  );
};

/** Shafix Lab wordmark with the orbit mark. */
const Logo = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex items-center gap-2.5", className)}>
    <span className="grid size-8 place-items-center rounded-[10px] border border-white/10 bg-gradient-to-b from-[#151b2b] to-[#070a12] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <OrbitMark className="size-[22px]" />
    </span>
    <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
      Shafix<span className="font-normal text-muted-foreground"> Lab</span>
    </span>
  </span>
);

export default Logo;
