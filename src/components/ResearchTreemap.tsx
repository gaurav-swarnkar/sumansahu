import { useEffect, useRef, useState } from "react";

/*
 * Study Planner "Key Research Highlights" treemap.
 * Five research outcomes (groups) split into the findings behind them. Tile area = how many of the
 * 12 interviewed students raised that finding (a student can raise several, so totals exceed 12).
 * COUNTS ARE ESTIMATES: replace `n` below with the coded interview tallies when available,
 * and drop the "estimated" note at the bottom once they are real.
 * Layout: one golden-ratio rectangle split in a spiral (left, top, right, bottom…) into the five outcomes, sized by volume;
 * findings are tiled inside each section. Thin white lines join everything into one box.
 * Colour: a pastel per outcome (largest first); a tile is deeper the more students raised it.
 */

const STUDENTS = 12;
type Finding = { label: string; n: number };
type Outcome = { name: string; summary: string; color: string; accent: string; findings: Finding[] };

const OUTCOMES: Outcome[] = [
  {
    name: "Planning vs. execution gap", color: "#3d2650", accent: "#f08a85",
    summary: "Aspirations don't match the time students really have, so plans fail again and again.",
    findings: [
      { label: "Plans don't fit around school and activities", n: 11 },
      { label: "Plans are too ambitious for the time available", n: 9 },
      { label: "No idea how long a task takes", n: 6 },
      { label: "Too many subjects to fit in a week", n: 5 },
    ],
  },
  {
    name: "Absence of self-correction", color: "#4a2040", accent: "#f5a5a0",
    summary: "One missed session cascades into abandoning the whole plan.",
    findings: [
      { label: "One missed session derails the week", n: 10 },
      { label: "Re-planning by hand is tedious", n: 8 },
      { label: "No way back after falling behind", n: 6 },
    ],
  },
  {
    name: "Need for transparency", color: "#3a3040", accent: "#e6cda5",
    summary: "Students want the reasoning behind a plan, not a rigid prescription.",
    findings: [
      { label: "Want the 'why' behind each suggestion", n: 8 },
      { label: "The final decision should stay theirs", n: 7 },
      { label: "Black-box plans feel untrustworthy", n: 4 },
    ],
  },
  {
    name: "Activity vs. learning confusion", color: "#22316a", accent: "#b9c2ea",
    summary: "Success is measured in ticks and minutes, not in what was learned.",
    findings: [
      { label: "Track time and ticks, not learning", n: 7 },
      { label: "Can't tell what they actually know", n: 5 },
      { label: "Streaks feel empty without progress", n: 3 },
    ],
  },
  {
    name: "Forward-looking guidance", color: "#1c2a58", accent: "#d5cfe0",
    summary: "Students need to know what's next, not only what's been done.",
    findings: [
      { label: "Don't know what to study next", n: 7 },
      { label: "Want next steps, not reviews", n: 4 },
      { label: "Milestones would keep them going", n: 2 },
    ],
  },
];

type Rect = { x: number; y: number; w: number; h: number };

// Squarified treemap: lays values (sorted large → small) into rect, keeping tiles close to square.
function squarify(values: number[], r: Rect): Rect[] {
  const total = values.reduce((a, b) => a + b, 0);
  const scale = (r.w * r.h) / total;
  const areas = values.map((v) => v * scale);
  const out: Rect[] = [];
  let { x, y, w, h } = r;
  let row: number[] = [];
  const worst = (rw: number[], side: number) => {
    const s = rw.reduce((a, b) => a + b, 0), mx = Math.max(...rw), mn = Math.min(...rw);
    return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
  };
  const place = (rw: number[]) => {
    const s = rw.reduce((a, b) => a + b, 0);
    if (w >= h) {
      const cw = s / h; let cy = y;
      rw.forEach((a) => { out.push({ x, y: cy, w: cw, h: a / cw }); cy += a / cw; });
      x += cw; w -= cw;
    } else {
      const rh = s / w; let cx = x;
      rw.forEach((a) => { out.push({ x: cx, y, w: a / rh, h: rh }); cx += a / rh; });
      y += rh; h -= rh;
    }
  };
  let i = 0;
  while (i < areas.length) {
    const side = Math.min(w, h), a = areas[i];
    if (!row.length || worst([...row, a], side) <= worst(row, side)) { row.push(a); i++; }
    else { place(row); row = []; }
  }
  if (row.length) place(row);
  return out;
}

const HEAD = 40; // section header height (px)
const PHI = 1.618;

// Spiral slice: each value takes its share of what's left, from the left, top, right, bottom in turn.
function spiral(values: number[], r: Rect, dirs: ("l" | "t" | "r" | "b")[]): Rect[] {
  let rem = { ...r }, rest = values.reduce((a, b) => a + b, 0);
  return values.map((v, i) => {
    if (i === values.length - 1) return rem;
    const k = v / rest, d = dirs[i % 4];
    rest -= v;
    let out: Rect;
    if (d === "l") { out = { ...rem, w: rem.w * k }; rem = { ...rem, x: rem.x + out.w, w: rem.w - out.w }; }
    else if (d === "t") { out = { ...rem, h: rem.h * k }; rem = { ...rem, y: rem.y + out.h, h: rem.h - out.h }; }
    else if (d === "r") { out = { ...rem, x: rem.x + rem.w * (1 - k), w: rem.w * k }; rem = { ...rem, w: rem.w - out.w }; }
    else { out = { ...rem, y: rem.y + rem.h * (1 - k), h: rem.h * k }; rem = { ...rem, h: rem.h - out.h }; }
    return out;
  });
}

// Inset a rect so white lines show: 3px between sections, 1px between findings, none under a header.
function edge(T: Rect, S: Rect, isHead: boolean, head = 0) {
  const at = (a: number, b: number) => Math.abs(a - b) < 0.5;
  const l = at(T.x, S.x) ? 1.5 : 0.5, r = at(T.x + T.w, S.x + S.w) ? 1.5 : 0.5;
  const t = isHead ? 1.5 : head && at(T.y, S.y + head) ? 0 : at(T.y, S.y) ? 1.5 : 0.5;
  const b = isHead ? 0 : at(T.y + T.h, S.y + S.h) ? 1.5 : 0.5;
  return { left: T.x + l, top: T.y + t, width: T.w - l - r, height: T.h - t - b };
}

// tile fill: the section pastel, lighter for findings fewer students raised
const shade = (hex: string, n: number, max: number) => `${hex}${Math.round((0.45 + 0.55 * (n / max)) * 255).toString(16).padStart(2, "0")}`;

export default function ResearchTreemap() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [active, setActive] = useState<{ g: number; f: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width < 640;
  const height = Math.round(narrow ? width * 2.5 : width / PHI); // golden rectangle; on phones the sections stack full width
  const totals = OUTCOMES.map((o) => o.findings.reduce((a, f) => a + f.n, 0));
  const sections = spiral(totals, { x: 0, y: 0, w: width, h: height }, narrow ? ["t", "t", "t", "t"] : ["l", "t", "r", "b"]);
  const act = active && OUTCOMES[active.g].findings[active.f];

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <div ref={box} className="relative w-full overflow-hidden rounded-2xl bg-surface" style={{ height }} onMouseLeave={() => setActive(null)}>
        {sections.map((S, g) => {
          const o = OUTCOMES[g], max = Math.max(...o.findings.map((f) => f.n));
          const head = S.h > HEAD + 40 ? HEAD : 0;
          const tiles = squarify(o.findings.map((f) => f.n), { x: S.x, y: S.y + head, w: S.w, h: S.h - head });
          return (
            <div key={o.name}>
              {/* section header, same pastel as its tiles so the section reads as one block */}
              {head > 0 && (
                <div className="absolute flex items-baseline justify-between gap-2 px-3 pt-2.5" style={{ ...edge({ x: S.x, y: S.y, w: S.w, h: head }, S, true), background: o.color }}>
                  <p className="truncate text-[13px] font-semibold text-ink" title={o.name}>{o.name}</p>
                  <p className="shrink-0 text-[13px] font-semibold tabular-nums" style={{ color: o.accent }}>{totals[g]}</p>
                </div>
              )}
              {tiles.map((T, f) => {
                const fd = o.findings[f], on = active?.g === g && active?.f === f;
                const box = edge(T, S, false, head), w = box.width, h = box.height;
                const num = w > 36 && h > 30, lines = Math.floor((h - 20 - (num ? 28 : 0)) / 16), label = w > 80 && lines >= 1;
                return (
                  <button key={fd.label} type="button"
                    onMouseEnter={() => setActive({ g, f })} onFocus={() => setActive({ g, f })} onClick={() => setActive({ g, f })}
                    aria-label={`${o.name}: ${fd.label}, ${fd.n} of ${STUDENTS} students`}
                    className="absolute flex flex-col justify-between overflow-hidden p-3 text-left outline-none transition-[filter] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink/40"
                    style={{ ...box, background: shade(o.color, fd.n, max), filter: on ? "brightness(0.95) saturate(1.3)" : undefined }}>
                    {label
                      ? <span className="overflow-hidden text-[12px] leading-4 text-ink-soft" style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: Math.min(lines, 4) }}>{fd.label}</span>
                      : <span />}
                    {num && <span className="text-xl font-semibold leading-none tabular-nums" style={{ color: o.accent }}>{fd.n}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* hovered tile, in full (labels in small tiles are cut short) */}
      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-ink-soft">
        {act ? <><span className="font-medium text-ink">{act.label}</span> · {act.n} of {STUDENTS} students</> : <span className="text-muted">Section and tile size = students out of {STUDENTS} who raised each finding. Hover or tap a tile to read it in full.</span>}
      </p>
      <p className="mt-1 text-[11px] text-muted">Counts are estimated, not exact tallies. A student can raise more than one finding.</p>
    </div>
  );
}
