import type { CSSProperties, ReactNode } from "react";
import { MotionConfig, motion } from "motion/react";

/*
 * Building blocks of the slide presentations (LetsTransport, Study Planner, My Journey).
 * Wrap the slides in <Deck>, then use one <Slide> per section.
 *
 * Sizing: slides are designed at 1440 x 810 and each one fills the screen. All units
 * mean "one design pixel", so calc(80*var(--x)) is "80px in the design":
 *   --x  across: side gaps and columns, follows the panel width
 *   --y  down: rows and top / bottom gaps, follows the screen height
 *   --u  type and pictures: the smaller of the two, so nothing is stretched or cut
 *   --m  one pixel for minimum text sizes; drops below 1px only while the open side
 *        menu squeezes a small laptop screen, so the whole slide shrinks together
 * From lg (1024px screens) the slides follow the design; below that they stack.
 * Text styles: lt-headline, lt-subtitle, lt-lead, lt-body, lt-label (src/styles/index.css).
 */

const unit = {
  "--x": "calc(100cqw / 1440)",
  "--u": "min(var(--x), max(0.68px, calc(100svh / 810)))",
  "--y": "clamp(var(--u), calc(100svh / 810), calc(1.7 * var(--u)))",
} as CSSProperties;

/** Side gaps of a slide. */
export const gutter = "px-5 min-[672px]:px-10 lg:px-[calc(80*var(--x))]";

/** font "site" sets the slides in the portfolio's own typeface; "lt" keeps LetsTransport's. */
export function Deck({ font = "site", children }: { font?: "site" | "lt"; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="@container w-full">
        <div style={unit} className={`[--m:1px] lg:[--m:min(1px,100cqw/976)] ${font === "site" ? "deck-site" : ""}`}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}

export function Slide({ id, label, className = "bg-white text-lt-ink", children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className={`relative scroll-mt-14 snap-start snap-always overflow-hidden lg:scroll-mt-0 lg:min-h-[calc(810*var(--y))] ${className}`}>
      {children}
    </section>
  );
}

export function SlideHeader({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`lt-label border-b px-5 py-4 text-center lg:py-[calc(26*var(--y))] ${dark ? "border-lt-ink-2 text-white" : "border-lt-line text-lt-ink"}`}>
      {children}
    </p>
  );
}

/** Fades content up once, when it scrolls into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
