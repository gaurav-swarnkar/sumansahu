import { useState } from "react";

/*
 * Behavioral segmentation mind map (Study Planner).
 * Level 1: three outcomes (big circles). Level 2: the planning behaviours from the segmentation table.
 * Level 3: thin "streams" with the evidence behind each behaviour, taken from elsewhere in this case study
 * (5 key gaps, key research highlights, interview insights, personas). Hover or tap a stream to read the source.
 * Behaviours shared by two outcomes sit between them in both colours; "Plans multiple subjects" is common to all three.
 * Click an outcome (or its chip) to highlight its streams; click again to show everything.
 * To edit: HUBS, NODES (level 2) and LEAVES (level 3) below. Canvas is 1200 wide; only y 55–855 is shown.
 */

type Hub = "drop" | "balanced" | "long";
const C: Record<Hub, string> = { drop: "#d9544f", balanced: "#a8803f", long: "#6b78b0" };
const SHARED_ALL = "#e0625d";
const W = 1200, H = 800, Y0 = 55; // visible canvas: y from Y0 to Y0 + H

const HUBS: { id: Hub; x: number; y: number; title: string[]; sub: string }[] = [
  { id: "drop", x: 380, y: 400, title: ["Higher", "drop-off"], sub: "Long-horizon · 22%" },
  { id: "balanced", x: 600, y: 660, title: ["Balanced", "engagement"], sub: "Parallel · 33%" },
  { id: "long", x: 820, y: 400, title: ["Longer", "engagement"], sub: "Realistic · 45%" },
];

type Node = { id: string; x: number; y: number; r?: number; label: string[]; groups: Hub[] };
const NODES: Node[] = [
  // Higher drop-off
  { id: "ahead", x: 290, y: 245, label: ["Plans 7+", "days ahead"], groups: ["drop"] },
  { id: "over", x: 470, y: 230, label: ["Plans", "beyond", "capacity"], groups: ["drop"] },
  { id: "offtrack", x: 215, y: 420, label: ["Falls off", "track"], groups: ["drop"] },
  { id: "norecover", x: 300, y: 575, label: ["Can't", "recover after", "a miss"], groups: ["drop"] },
  // Common to all three
  { id: "multi", x: 600, y: 410, r: 58, label: ["Plans", "multiple", "subjects"], groups: ["drop", "balanced", "long"] },
  // Balanced engagement
  { id: "parallel", x: 440, y: 770, label: ["Works in", "parallel"], groups: ["balanced"] },
  // Balanced + Longer
  { id: "capacity", x: 710, y: 530, label: ["Plan", "matches", "capacity"], groups: ["balanced", "long"] },
  { id: "ontrack", x: 805, y: 610, label: ["Stays on", "track"], groups: ["balanced", "long"] },
  { id: "recovers", x: 900, y: 690, label: ["Recovers", "after", "a miss"], groups: ["balanced", "long"] },
  // Longer engagement
  { id: "realistic", x: 910, y: 235, r: 60, label: ["Plans", "realistically"], groups: ["long"] },
  { id: "adapts", x: 990, y: 430, label: ["Adapts the", "plan"], groups: ["long"] },
];

const EDGES: [string, string][] = [
  ["drop", "ahead"], ["drop", "over"], ["drop", "offtrack"], ["drop", "norecover"],
  ["drop", "multi"], ["balanced", "multi"], ["long", "multi"],
  ["balanced", "parallel"],
  ["balanced", "capacity"], ["long", "capacity"],
  ["balanced", "ontrack"], ["long", "ontrack"],
  ["balanced", "recovers"], ["long", "recovers"],
  ["long", "realistic"], ["long", "adapts"],
];

// Level 3 streams: angle (degrees, 0 = right, 90 = down) and length from the parent behaviour
type Leaf = { parent: string; angle: number; len?: number; label: string[]; note: string; source: string };
const LEAVES: Leaf[] = [
  { parent: "ahead", angle: -150, label: ["Unrealistic", "targets"], note: "Plan too far ahead and set unrealistic targets.", source: "Key gap: Overplanning" },
  { parent: "ahead", angle: -95, label: ["Aspiration beats", "feasibility"], note: "Students' aspirations don't match their feasibility, causing repeated planning failures.", source: "Research: planning vs. execution gap" },
  { parent: "over", angle: -100, label: ["Workload ≠", "real capacity"], note: "Planned workload doesn't match their actual capacity.", source: "Key gap: Poor plan-action fit" },
  { parent: "over", angle: -35, label: ["Feels", "overwhelmed"], note: "Too many subjects to plan; spends more time planning; feels overwhelmed easily.", source: "Persona: The Overwhelmed Planner" },
  { parent: "offtrack", angle: -150, label: ["Rigid", "plans"], note: "Hard to adapt plans when subjects, priorities or schedules change.", source: "Key gap: Lack of flexibility" },
  { parent: "offtrack", angle: 150, label: ["Skips when", "busy"], note: "Loses motivation quickly and misses sessions when busy.", source: "Persona: The Inconsistent Learner" },
  { parent: "norecover", angle: 175, label: ["One miss", "cascades"], note: "One missed session cascades into complete plan abandonment without recovery options.", source: "Research: absence of self-correction" },
  { parent: "norecover", angle: 115, label: ["Hard to", "catch up"], note: "Missing a session often leads to falling behind and disengagement.", source: "Key gap: Weak recovery" },
  { parent: "multi", angle: -90, len: 105, label: ["Too many", "subjects to fit"], note: "\"I know I need to study, but I don't know how to fit everything in.\"", source: "Persona: The Overwhelmed Planner" },
  { parent: "parallel", angle: 205, label: ["Fits school &", "activities"], note: "Plans need to fit around school, extracurriculars and personal time.", source: "Interview insight" },
  { parent: "parallel", angle: 150, label: ["Balances study", "and life"], note: "Seeing a balance between study and other priorities is important.", source: "Interview insight" },
  { parent: "realistic", angle: -85, label: ["Builds", "momentum"], note: "Realistic goals that are achievable build momentum and confidence.", source: "Interview insight" },
  { parent: "ontrack", angle: -25, label: ["Sees small", "wins"], note: "Seeing progress, even small wins, motivates continued effort.", source: "Interview insight" },
  { parent: "ontrack", angle: 100, label: ["Visual", "progress"], note: "Visual progress trackers keep students motivated and focused.", source: "Interview insight" },
  { parent: "recovers", angle: 25, label: ["Recovery", "options"], note: "Recovery options help students stay engaged after missing a session.", source: "Interview insight" },
  { parent: "realistic", angle: -125, label: ["Small, doable", "steps"], note: "Smaller, achievable steps make the plan feel more realistic.", source: "Interview insight" },
  { parent: "realistic", angle: -45, label: ["Clear time", "estimates"], note: "Clear time estimates help set realistic expectations.", source: "Interview insight" },
  { parent: "adapts", angle: -45, label: ["Flexes when", "life changes"], note: "Students prefer flexibility to adjust when unexpected things come up.", source: "Interview insight" },
  { parent: "adapts", angle: 45, label: ["Knows what's", "next"], note: "Students need guidance on \"what's next\", not just reflection on what's been done.", source: "Research: forward-looking guidance" },
];

const HUB_R = 86, NODE_R = 58, LEAF_LEN = 92, DOT = 7;

type P = { x: number; y: number; r: number; color: string; groups: Hub[] };
const nodeColor = (n: Node) => (n.groups.length === 3 ? SHARED_ALL : C[n.groups[0]]);
const point = (id: string): P => {
  const h = HUBS.find((h) => h.id === id);
  if (h) return { x: h.x, y: h.y, r: HUB_R, color: C[h.id], groups: [h.id] };
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x, y: n.y, r: n.r ?? NODE_R, color: nodeColor(n), groups: n.groups };
};
const leafPos = (l: Leaf) => {
  const p = point(l.parent), a = (l.angle * Math.PI) / 180, d = p.r + (l.len ?? LEAF_LEN) - 40;
  return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, cos: Math.cos(a), sin: Math.sin(a) };
};

// Organic connector: wide where it meets each circle, pinched in the middle (like the reference map)
function connector(a: { x: number; y: number }, b: { x: number; y: number }, wa: number, wb: number, m: number) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const pt = (t: number, w: number) => `${(a.x + ux * L * t + nx * w).toFixed(1)},${(a.y + uy * L * t + ny * w).toFixed(1)}`;
  return `M${pt(0, wa)} C${pt(0.38, m)} ${pt(0.62, m)} ${pt(1, wb)} L${pt(1, -wb)} C${pt(0.62, -m)} ${pt(0.38, -m)} ${pt(0, -wa)} Z`;
}

export default function SegmentMindMap() {
  const [focus, setFocus] = useState<Hub | null>(null);
  const [leaf, setLeaf] = useState<number | null>(null);
  const on = (groups: Hub[]) => !focus || groups.includes(focus);
  const pick = (h: Hub) => setFocus((f) => (f === h ? null : h));
  const fade = { transition: "opacity .3s" };
  const L = leaf != null ? LEAVES[leaf] : null;

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/70">
          {focus ? (
            <>Showing what drives <strong className="text-ink">{HUBS.find((h) => h.id === focus)!.title.join(" ").toLowerCase()}</strong>. Click it again to see all.</>
          ) : (
            "Click an outcome to follow its streams. Hover a thin stream for the research behind it."
          )}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Highlight an outcome">
          {HUBS.map((h) => (
            <button key={h.id} onClick={() => pick(h.id)} aria-pressed={focus === h.id}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${focus === h.id ? "bg-brand-800 text-white" : "bg-ink/5 text-ink/70 hover:bg-ink/10"}`}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: C[h.id] }} />
              {h.title.join(" ")}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 min-h-[3.25rem] rounded-xl bg-ink/[0.03] px-4 py-2.5 text-sm" aria-live="polite">
        {L ? (
          <>
            <span className="text-ink/80">{L.note}</span>
            <span className="ml-2 whitespace-nowrap text-xs font-semibold text-ink/65">{L.source}</span>
          </>
        ) : (
          <span className="text-ink/65">Evidence appears here: each thin stream links a behaviour to a finding from the gaps, research and personas in this case study.</span>
        )}
      </div>

      <div className="-mx-2 mt-1 overflow-x-auto">
        <p className="px-2 pt-1 text-right text-xs text-ink/65 sm:hidden">Swipe to see the full map →</p>
        <svg viewBox={`0 ${Y0} ${W} ${H}`} className="w-full min-w-[680px]" role="img"
          aria-label="Mind map of three outcomes. Higher drop-off: plans 7+ days ahead, plans beyond capacity, falls off track, can't recover after a miss. Balanced engagement: works in parallel. Shared by balanced and longer engagement: plan matches capacity, stays on track, recovers after a miss. Longer engagement: plans realistically, adapts the plan. All three plan multiple subjects. Each behaviour links to supporting research findings.">
          <defs>
            {EDGES.map(([a, b]) => {
              const A = point(a), B = point(b);
              const end = B.groups.length === 2 && B.groups.includes(a as Hub) ? A.color : B.color;
              return (
                <linearGradient key={`g-${a}-${b}`} id={`g-${a}-${b}`} gradientUnits="userSpaceOnUse" x1={A.x} y1={A.y} x2={B.x} y2={B.y}>
                  <stop offset="0.35" stopColor={A.color} />
                  <stop offset="0.65" stopColor={end} />
                </linearGradient>
              );
            })}
            {NODES.filter((n) => n.groups.length === 2).map((n) => (
              <linearGradient key={`f-${n.id}`} id={`f-${n.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0.2" stopColor={C[n.groups[0]]} />
                <stop offset="0.8" stopColor={C[n.groups[1]]} />
              </linearGradient>
            ))}
          </defs>

          {/* Level 3 streams (drawn first, under everything) */}
          {LEAVES.map((l, i) => {
            const p = point(l.parent), q = leafPos(l);
            const color = p.groups.length === 2 ? C[p.groups[1]] : p.color;
            const hot = leaf === i;
            const anchor = q.cos > 0.35 ? "start" : q.cos < -0.35 ? "end" : "middle";
            const tx = anchor === "start" ? q.x + 13 : anchor === "end" ? q.x - 13 : q.x;
            const lh = 17;
            const ty = anchor === "middle" ? (q.sin < 0 ? q.y - 17 - (l.label.length - 1) * lh : q.y + 28) : q.y + 4 - ((l.label.length - 1) * lh) / 2;
            return (
              <g key={i} opacity={on(p.groups) ? 1 : 0.12} style={{ ...fade, cursor: "help" }}
                onPointerEnter={() => setLeaf(i)} onPointerLeave={() => setLeaf((v) => (v === i ? null : v))} onClick={() => setLeaf(i)}>
                <path d={connector(p, q, 9, 3, 1.1)} fill={color} opacity={hot ? 1 : 0.75} />
                <circle cx={q.x} cy={q.y} r={hot ? DOT + 2 : DOT} fill={color} stroke="#0d1a40" strokeWidth={2} />
                <circle cx={q.x} cy={q.y} r={26} fill="transparent" />
                <text textAnchor={anchor} className={`text-[15px] ${hot ? "fill-ink font-semibold" : "fill-ink/75 font-medium"}`}
                  style={{ paintOrder: "stroke", stroke: "#0d1a40", strokeWidth: 4, strokeLinejoin: "round" }}>
                  {l.label.map((t, j) => <tspan key={j} x={tx} y={ty + j * lh}>{t}</tspan>)}
                </text>
                <title>{`${l.note} (${l.source})`}</title>
              </g>
            );
          })}

          {EDGES.map(([a, b]) => {
            const A = point(a), B = point(b);
            const active = !focus || a === focus;
            return <path key={`${a}-${b}`} d={connector(A, B, Math.min(A.r * 0.42, 24), Math.min(B.r * 0.42, 24), 2.2)} fill={`url(#g-${a}-${b})`} opacity={active ? 1 : 0.12} style={fade} />;
          })}

          {NODES.map((n) => {
            const r = n.r ?? NODE_R;
            const fill = n.groups.length === 2 ? `url(#f-${n.id})` : nodeColor(n);
            const lh = 15, y0 = n.y - ((n.label.length - 1) * lh) / 2 + 4;
            return (
              <g key={n.id} opacity={on(n.groups) ? 1 : 0.15} style={fade}>
                <circle cx={n.x} cy={n.y} r={r} fill={fill} />
                <text textAnchor="middle" className="fill-white text-[12.5px] font-semibold uppercase">
                  {n.label.map((l, i) => <tspan key={i} x={n.x} y={y0 + i * lh}>{l}</tspan>)}
                </text>
              </g>
            );
          })}

          {HUBS.map((h) => (
            <g key={h.id} role="button" tabIndex={0} aria-pressed={focus === h.id} aria-label={`${h.title.join(" ")}, ${h.sub}`}
              onClick={() => pick(h.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(h.id))}
              opacity={on([h.id]) ? 1 : 0.25} style={{ ...fade, cursor: "pointer", outline: "none" }} className="group">
              <circle cx={h.x} cy={h.y} r={HUB_R + 8} fill={C[h.id]} opacity={focus === h.id ? 0.18 : 0} className="transition-opacity group-hover:opacity-[0.12] group-focus-visible:opacity-30" />
              <circle cx={h.x} cy={h.y} r={HUB_R} fill={C[h.id]} />
              <text textAnchor="middle" className="fill-white text-[20px] font-bold uppercase tracking-wide">
                <tspan x={h.x} y={h.y - 14}>{h.title[0]}</tspan>
                <tspan x={h.x} y={h.y + 10}>{h.title[1]}</tspan>
              </text>
              <text x={h.x} y={h.y + 35} textAnchor="middle" className="fill-white/85 text-[12.5px] font-medium">{h.sub}</text>
            </g>
          ))}
        </svg>
      </div>
      <p className="mt-1 text-xs text-ink/65">Segments from 620 retained students. Thin streams link each behaviour to findings from the key gaps, research highlights, interviews and personas in this case study.</p>
    </div>
  );
}
