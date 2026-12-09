import { useEffect, useRef, useState } from "react";

/*
 * Study Planner "Key Research Highlights" treemap.
 * Five research outcomes (groups) split into the findings behind them. Tile area = how many of the
 * 12 interviewed students raised that finding (a student can raise several, so totals exceed 12).
 * COUNTS ARE ESTIMATES: replace `n` below with the coded interview tallies when available,
 * and drop the "estimated" note at the bottom once they are real.
 * Colour = outcome, shaded from dark (most mentioned) to light, using the theme's purple ramp.
 */

const STUDENTS = 12;
type Finding = { label: string; n: number };
type Outcome = { name: string; summary: string; color: string; findings: Finding[] };

const OUTCOMES: Outcome[] = [
  {
    name: "Planning vs. execution gap", color: "#3f0390",
    summary: "Aspirations don't match the time students really have, so plans fail again and again.",
    findings: [
      { label: "Plans don't fit around school and activities", n: 11 },
      { label: "Plans are too ambitious for the time available", n: 9 },
      { label: "No idea how long a task takes", n: 6 },
      { label: "Too many subjects to fit in a week", n: 5 },
    ],
  },
  {
    name: "Absence of self-correction", color: "#4c04a9",
    summary: "One missed session cascades into abandoning the whole plan.",
    findings: [
      { label: "One missed session derails the week", n: 10 },
      { label: "Re-planning by hand is tedious", n: 8 },
      { label: "No way back after falling behind", n: 6 },
    ],
  },
  {
    name: "Need for transparency", color: "#6505e7",
    summary: "Students want the reasoning behind a plan, not a rigid prescription.",
    findings: [
      { label: "Want the 'why' behind each suggestion", n: 8 },
      { label: "The final decision should stay theirs", n: 7 },
      { label: "Black-box plans feel untrustworthy", n: 4 },
    ],
  },
  {
    name: "Activity vs. learning confusion", color: "#7322ff",
    summary: "Success is measured in ticks and minutes, not in what was learned.",
    findings: [
      { label: "Track time and ticks, not learning", n: 7 },
      { label: "Can't tell what they actually know", n: 5 },
      { label: "Streaks feel empty without progress", n: 3 },
    ],
  },
  {
    name: "Forward-looking guidance", color: "#884bdb",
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

const GAP = 2, HEAD = 46; // white spacer between tiles; outcome header height

export default function ResearchTreemap() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [active, setActive] = useState<{ g: number; f: number } | null>(null);
  const [table, setTable] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [table]);

  const height = width < 640 ? Math.round(width * 1.45) : Math.round(width * 0.56);
  const totals = OUTCOMES.map((o) => o.findings.reduce((a, f) => a + f.n, 0));
  const groups = squarify(totals, { x: 0, y: 0, w: width, h: height });
  const all = totals.reduce((a, b) => a + b, 0);
  const sel = active ?? { g: 0, f: 0 };
  const so = OUTCOMES[sel.g], sf = so.findings[sel.f];

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink">What students raised in interviews</p>
          <p className="text-xs text-muted">Tile size = students (of {STUDENTS}) who raised each finding · {all} mentions in total</p>
        </div>
        <div role="tablist" aria-label="Research highlights view" className="inline-flex rounded-full bg-canvas p-1 text-xs">
          {[["Treemap", false], ["Table", true]].map(([l, t]) => (
            <button key={String(l)} role="tab" aria-selected={table === t} onClick={() => setTable(t as boolean)}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${table === t ? "bg-white text-brand-700 shadow-sm ring-1 ring-ink/5" : "text-muted hover:text-ink"}`}>{l as string}</button>
          ))}
        </div>
      </div>

      {table ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wide text-muted">
              <tr><th className="py-2 pr-3 font-medium">Outcome</th><th className="py-2 pr-3 font-medium">Finding</th><th className="py-2 text-right font-medium">Students</th></tr>
            </thead>
            <tbody>
              {OUTCOMES.map((o, g) => o.findings.map((f, i) => (
                <tr key={f.label} className="border-t border-ink/5">
                  <td className="py-2 pr-3 align-top font-medium text-ink">{i === 0 ? <>{o.name} <span className="font-normal text-muted">({totals[g]})</span></> : ""}</td>
                  <td className="py-2 pr-3 text-ink-soft">{f.label}</td>
                  <td className="py-2 text-right tabular-nums text-ink">{f.n} of {STUDENTS}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div ref={box} className="relative mt-4 w-full overflow-hidden rounded-xl" style={{ height }} onMouseLeave={() => setActive(null)}>
            {groups.map((G, g) => {
              const o = OUTCOMES[g];
              const showHead = G.h > HEAD + 40 && G.w > 120;
              const inner = { x: G.x, y: G.y + (showHead ? HEAD : 0), w: G.w, h: G.h - (showHead ? HEAD : 0) };
              const tiles = squarify(o.findings.map((f) => f.n), inner);
              return (
                <div key={o.name}>
                  {showHead && (
                    <div className="absolute flex flex-col justify-center px-3 text-white" style={{ left: G.x + GAP / 2, top: G.y + GAP / 2, width: G.w - GAP, height: HEAD, background: o.color, borderBottom: "1px solid rgba(255,255,255,0.25)" }}>
                      <p className="truncate text-[13px] font-semibold leading-tight">{o.name}</p>
                      <p className="text-[11px] text-white/75">{totals[g]} mentions</p>
                    </div>
                  )}
                  {tiles.map((T, f) => {
                    const fd = o.findings[f], on = active?.g === g && active?.f === f;
                    const mid = T.w > 52 && T.h > 34, lines = Math.floor((T.h - GAP - 20 - (mid ? 26 : 0)) / 16), big = T.w > 84 && lines >= 1;
                    return (
                      <button key={fd.label} type="button"
                        onMouseEnter={() => setActive({ g, f })} onFocus={() => setActive({ g, f })} onClick={() => setActive({ g, f })}
                        aria-label={`${o.name}: ${fd.label}, ${fd.n} of ${STUDENTS} students`}
                        className="absolute flex flex-col justify-end overflow-hidden p-2.5 text-left text-white outline-none transition-[filter] focus-visible:ring-2 focus-visible:ring-lime"
                        style={{ left: T.x + GAP / 2, top: T.y + GAP / 2, width: T.w - GAP, height: T.h - GAP, background: o.color, opacity: active && !on ? 0.72 : 1, filter: on ? "brightness(1.18)" : undefined }}>
                        {big && <span className="mb-auto overflow-hidden text-[12px] leading-4 text-white/90" style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: Math.min(lines, 4) }}>{fd.label}</span>}
                        {mid && <span className="text-lg font-semibold leading-none tabular-nums">{fd.n}<span className="ml-0.5 text-[11px] font-normal text-white/70">/{STUDENTS}</span></span>}
                      </button>
                    );
                  })}
                  {!showHead && (
                    <span className="pointer-events-none absolute left-0 top-0 m-1 rounded bg-black/20 px-1.5 text-[10px] font-medium text-white" style={{ left: G.x, top: G.y }}>{o.name}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* detail for the hovered / focused tile */}
          <div aria-live="polite" className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-1 rounded-xl bg-canvas px-4 py-3">
            <span className="mt-1 size-2.5 shrink-0 rounded-sm" style={{ background: so.color }} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{sf.label}</p>
              <p className="text-xs text-muted">{so.name}: {so.summary}</p>
            </div>
            <p className="w-full pl-6 text-sm font-semibold tabular-nums text-brand-700 sm:w-auto sm:pl-0">{sf.n} of {STUDENTS} students <span className="font-normal text-muted">({Math.round((sf.n / STUDENTS) * 100)}%)</span></p>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-soft">
            {OUTCOMES.map((o, g) => (
              <li key={o.name} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ background: o.color }} aria-hidden="true" />{o.name} <span className="text-muted">{totals[g]}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-[11px] text-muted">Counts are estimated, not exact tallies. A student can raise more than one finding.</p>
    </div>
  );
}
