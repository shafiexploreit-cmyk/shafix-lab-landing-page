import type { HTMLAttributes, MouseEvent } from "react";
import { cn } from "@/lib/utils";

/** Card whose glow and border light follow the pointer (styles live in `.spotlight`). */
const SpotlightCard = ({ className, onMouseMove, children, ...rest }: HTMLAttributes<HTMLDivElement>) => {
  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
    onMouseMove?.(e);
  };

  return (
    <div className={cn("spotlight", className)} onMouseMove={handleMove} {...rest}>
      {children}
    </div>
  );
};

export default SpotlightCard;
