import type { ReactNode } from "react";

/** Italic serif accent used for the key word of a headline. */
const Accent = ({ children }: { children: ReactNode }) => (
  <span className="font-serif font-normal italic tracking-[-0.01em] text-accent-gradient pr-[0.06em]">{children}</span>
);

export default Accent;
