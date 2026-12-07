import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

const PATTERN = /^(\D*)(\d+(?:\.\d+)?)(.*)$/;

/** Counts the numeric part of a stat such as "99.9%" or "50+" up from zero when it scrolls into view. */
const CountUp = ({ value, className }: { value: string; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => {
    const match = value.match(PATTERN);
    return match ? `${match[1]}0${match[3]}` : value;
  });

  useEffect(() => {
    const match = value.match(PATTERN);
    if (!match || reduceMotion) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const [, prefix, num, suffix] = match;
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const controls = animate(0, parseFloat(num), {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(`${prefix}${v.toFixed(decimals)}${suffix}`),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
};

export default CountUp;
