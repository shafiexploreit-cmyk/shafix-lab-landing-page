import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "split" | "center";
  className?: string;
}

export const Eyebrow = ({ index, children, className }: { index: string; children: ReactNode; className?: string }) => (
  <p className={cn("eyebrow", className)}>
    <span className="text-primary">{index}</span>
    <span aria-hidden="true" className="h-px w-8 bg-white/15" />
    {children}
  </p>
);

/** Editorial section header: numbered eyebrow, large title, optional supporting copy. */
const SectionHeader = ({ index, eyebrow, title, description, align = "split", className }: SectionHeaderProps) => {
  if (align === "center") {
    return (
      <Reveal className={cn("mx-auto mb-16 max-w-3xl text-center md:mb-20", className)}>
        <Eyebrow index={index} className="mb-6 justify-center">
          {eyebrow}
        </Eyebrow>
        <h2 className="h2">{title}</h2>
        {description && <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
      </Reveal>
    );
  }

  return (
    <Reveal className={cn("mb-14 grid gap-8 md:mb-20 lg:grid-cols-12 lg:items-end", className)}>
      <div className="lg:col-span-7">
        <Eyebrow index={index} className="mb-6">
          {eyebrow}
        </Eyebrow>
        <h2 className="h2">{title}</h2>
      </div>
      {description && (
        <p className="max-w-md text-lg leading-relaxed text-muted-foreground lg:col-span-5 lg:justify-self-end lg:pb-2">
          {description}
        </p>
      )}
    </Reveal>
  );
};

export default SectionHeader;
