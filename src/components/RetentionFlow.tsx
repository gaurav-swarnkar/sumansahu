import { useState } from "react";

/*
 * Proportional flow (band width = number of students) for a 100-student sample.
 * 100 sign up → split at Day 7 (still learning / dropped) → still-learning splits again at Habit.
 *   Before: 10 still learning, 90 dropped · 3 self-sustaining, 7 need nudges (business case)
 *   After:  37 still learning, 63 dropped · 3× daily learning time (results).
 *           The case study has no After habit split: 22 self-sustaining / 15 need nudges is an ESTIMATE
 *           (set by the author, about 60% of retained) and is labelled as such in the chart.
 *   Target 25 (objective 01) is shown as a dashed marker.
 * Each scenario is one colour; checkboxes show Before, After or both overlaid.
 */

type Key = "before" | "after";
type Band = { id: string; label: string; value: number; d: string };

const SC = {
  before: { label: "Before", color: "#c9605c", retained: 10, self: 3 as number | null, estimate: false, habit: "need nudges" },
  after: { label: "After", color: "#6b78b0", retained: 37, self: 22 as number | null, estimate: true, habit: "3× daily learning time" },
};
const TARGET = 25;

// Geometry (SVG user units)
const W = 1000, H = 440, TOP = 76, BOTTOM = 20, GAP = 24;
const X0 = 110, XS = 260, X1 = 540, X2 = 780; // sign-up, split point, Day 7, Habit
const S = (H - TOP - BOTTOM - GAP) / 127; // room for 37 still learning + 90 dropped
const DROP_BOTTOM = H - BOTTOM;

const curve = (x0: number, a0: number, a1: number, x1: number, b0: number, b1: number) => {
  const m = (x0 + x1) / 2;
  return `M${x0},${a0} C${m},${a0} ${m},${b0} ${x1},${b0} L${x1},${b1} C${m},${b1} ${m},${a1} ${x0},${a1} Z`;
};
const rect = (x0: number, x1: number, y0: number, y1: number) => `M${x0},${y0} H${x1} V${y1} H${x0} Z`;

function bands(k: Key): Band[] {
  const { retained: r, self } = SC[k];
  const out: Band[] = [
    { id: "signup", label: "signed up", value: 100, d: rect(X0, XS, TOP, TOP + 100 * S) },
    { id: "retained", label: "still learning on Day 7", value: r, d: curve(XS, TOP, TOP + r * S, X1, TOP, TOP + r * S) },
    { id: "dropped", label: "dropped by Day 7", value: 100 - r, d: curve(XS, TOP + r * S, TOP + 100 * S, X1, DROP_BOTTOM - (100 - r) * S, DROP_BOTTOM) },
  ];
  if (self != null) {
    out.push({ id: "self", label: "self-sustaining, no reminders needed", value: self, d: curve(X1, TOP, TOP + self * S, X2, TOP, TOP + self * S) });
    out.push({ id: "nudged", label: "kept going only with nudges", value: r - self, d: curve(X1, TOP + self * S, TOP + r * S, X2, TOP + self * S + 10, TOP + r * S + 10) });
  } else {
    out.push({ id: "habit", label: "kept learning, 3× daily learning time", value: r, d: curve(X1, TOP, TOP + r * S, X2, TOP, TOP + r * S) });
  }
  return out;
}

export default function RetentionFlow() {
  const [show, setShow] = useState<Record<Key, boolean>>({ before: true, after: true });
  const [hover, setHover] = useState<{ k: Key; b: Band } | null>(null);
  const keys = (["before", "after"] as Key[]).filter((k) => show[k]);
  const both = keys.length === 2;

  const toggle = (k: Key) =>
    setShow((p) => {
      const n = { ...p, [k]: !p[k] };
      return n.before || n.after ? n : p; // keep at least one visible
    });

  const readout = hover
    ? `${SC[hover.k].label}: ${hover.b.value} of 100 ${hover.b.label}.`
    : both
      ? `Of 100 students, Day-7 retention went from ${SC.before.retained} to ${SC.after.retained}, past the target of ${TARGET}. Dropouts fell from ${100 - SC.before.retained} to ${100 - SC.after.retained}.`
      : keys[0] === "before"
        ? `Before: of 100 students, ${SC.before.retained} were still learning on Day 7 and only ${SC.before.self} kept going without a nudge.`
        : `After: of 100 students, ${SC.after.retained} were still learning on Day 7 (target ${TARGET}), with 3× the daily learning time. Est. ${SC.after.self} kept going without a nudge.`;

  const halo = { paintOrder: "stroke" as const, stroke: "#0d1a40", strokeWidth: 5, strokeLinejoin: "round" as const };
  const swatch = (k: Key, x: number, y: number) => <rect x={x} y={y - 9} width={10} height={10} rx={2} fill={SC[k].color} />;

  // Stacked label lines, one per visible scenario
  const lines = (x: number, y: number, text: (k: Key) => string, dy = 18) =>
    keys.map((k, i) => (
      <g key={k}>
        {swatch(k, x, y + i * dy)}
        <text x={x + 16} y={y + i * dy} className="fill-ink text-[14px] font-medium" style={halo}>{text(k)}</text>
      </g>
    ));

  return (
    <div className="rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <legend className="sr-only">Show scenarios</legend>
        <span className="text-sm font-medium text-ink/70">Show</span>
        {(["before", "after"] as Key[]).map((k) => (
          <label key={k} className="inline-flex cursor-pointer select-none items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" checked={show[k]} onChange={() => toggle(k)} className="h-4 w-4 cursor-pointer rounded" style={{ accentColor: SC[k].color }} />
            <span className="h-2.5 w-4 rounded-sm" style={{ background: SC[k].color }} />
            {SC[k].label}
          </label>
        ))}
        <span className="inline-flex items-center gap-2 text-sm text-ink/70">
          <span className="w-4 border-t-2 border-dashed border-ink/60" />Target {TARGET}
        </span>
      </fieldset>

      <p className="mt-4 min-h-[2.5rem] text-sm leading-relaxed text-ink/70" aria-live="polite">{readout}</p>

      <div className="-mx-2 overflow-x-auto">
        <p className="px-2 pb-1 text-right text-xs text-ink/65 sm:hidden">Swipe to see Habit →</p>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[600px]" role="img"
          aria-label={`Of 100 students: before, ${SC.before.retained} still learning on Day 7 and ${SC.before.self} self-sustaining; after, ${SC.after.retained} still learning on Day 7.`}>
          {[["Sign-up", X0, "start"], ["Day 7", X1, "middle"], ["Habit", X2, "start"]].map(([t, x, a]) => (
            <text key={t as string} x={x as number} y={16} textAnchor={a as "start" | "middle"} className="fill-ink/40 text-[13px] font-semibold uppercase tracking-wider">{t}</text>
          ))}

          {/* Both: After fill underneath, Before solid over it (white underlay keeps the overlap clean orange), After outline on top */}
          {[...keys].reverse().map((k) => (
            <g key={k}>
              {bands(k).map((b) => {
                const hot = hover?.k === k && hover.b.id === b.id;
                return (
                  <g key={b.id}>
                    {both && k === "before" && <path d={b.d} fill="#0d1a40" />}
                    <path d={b.d} fill={SC[k].color}
                      fillOpacity={hot ? 0.85 : !both ? 0.65 : k === "before" ? 0.6 : 0.3}
                      style={{ cursor: "pointer", transition: "fill-opacity .25s" }}
                      onPointerEnter={() => setHover({ k, b })} onPointerLeave={() => setHover(null)}>
                      <title>{`${SC[k].label}: ${b.value} of 100 ${b.label}`}</title>
                    </path>
                  </g>
                );
              })}
            </g>
          ))}
          {both && bands("after").map((b) => (
            <path key={`o-${b.id}`} d={b.d} fill="none" stroke={SC.after.color} strokeWidth={2.5} strokeLinejoin="round" pointerEvents="none" />
          ))}

          {/* Target marker on the Day-7 still-learning node */}
          <line x1={X1 - 30} x2={X1 + 30} y1={TOP + TARGET * S} y2={TOP + TARGET * S} stroke="#fbeae8" strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={X1 - 36} y={TOP + TARGET * S + 4} textAnchor="end" className="fill-ink/70 text-[13px] font-semibold" style={halo}>Target {TARGET}</text>

          {/* Labels (ink text, colour carried by the swatch) */}
          <text x={X0} y={TOP - 14} className="fill-ink text-[15px] font-semibold" style={halo}>100 students</text>
          {lines(X1 - 60, TOP - 32 + (both ? 0 : 18), (k) => `${SC[k].retained} still learning`)}
          {lines(X1 + 14, DROP_BOTTOM - 34 * S, (k) => `${100 - SC[k].retained} dropped by Day 7`)}
          {keys.map((k, i) => {
            const y = TOP + 12 + i * 44;
            const [main, sub] = k === "before"
              ? [`${SC.before.self} self-sustaining`, `${SC.before.retained - (SC.before.self as number)} need nudges (97% overall)`]
              : [`${SC.after.self} self-sustaining (est.)`, `${SC.after.retained - (SC.after.self as number)} need nudges (est.)`];
            return (
              <g key={k}>
                {swatch(k, X2 + 14, y)}
                <text x={X2 + 30} y={y} className="fill-ink text-[14px] font-medium" style={halo}>{main}</text>
                <text x={X2 + 30} y={y + 17} className="fill-ink/55 text-[13px]" style={halo}>{sub}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <details className="mt-3 text-sm text-ink/70">
        <summary className="cursor-pointer text-xs font-medium text-ink/65 hover:text-ink">Show as table</summary>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="text-xs text-ink/65"><tr><th className="py-1">Of 100 students</th><th>Before</th><th>After</th></tr></thead>
          <tbody>
            <tr className="border-t border-ink/5"><td className="py-1">Still learning on Day 7</td><td>{SC.before.retained}</td><td>{SC.after.retained} (target {TARGET})</td></tr>
            <tr className="border-t border-ink/5"><td className="py-1">Dropped by Day 7</td><td>{100 - SC.before.retained}</td><td>{100 - SC.after.retained}</td></tr>
            <tr className="border-t border-ink/5"><td className="py-1">Habit</td><td>{SC.before.self} self-sustaining, {SC.before.retained - (SC.before.self as number)} need nudges</td><td>{SC.after.self} self-sustaining, {SC.after.retained - (SC.after.self as number)} need nudges (estimate)</td></tr>
          </tbody>
        </table>
      </details>
      <p className="mt-2 text-xs text-ink/65">Band width = number of students in a 100-student sample, scaled from the measured rates. After habit split (self-sustaining vs nudges) is an estimate. Tick Before, After or both; hover a band for its numbers.</p>
    </div>
  );
}
