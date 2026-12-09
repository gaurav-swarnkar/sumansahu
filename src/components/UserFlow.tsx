import { useState } from "react";
import HScroll from "./HScroll";

/*
 * Study Planner user flow: New flow (Study Planner with Notsi) vs Old flow (manual planner), as tabs.
 * A flowchart laid out on a grid: phases across the top, the main path on row 0, branches on rows 1–2.
 * Every old branch ends in a drop-off; every new branch loops back into studying.
 * To edit: change FLOWS below. A node sits at column c, row r. Edges join node ids;
 * `lane` routes a loop underneath the chart at that y, `back` marks a way back into the plan (drawn in purple).
 */

type Key = "new" | "old";
type Kind = "start" | "end" | "screen" | "action" | "system" | "decision" | "drop";
type Node = { id: string; c: number; r: number; kind: Kind; text: string; pain?: string };
type Edge = { a: string; b: string; label?: string; lane?: number; back?: boolean };
type Flow = {
  label: string; sub: string; summary: string;
  phases: { name: string; from: number; to: number }[];
  nodes: Node[]; edges: Edge[];
  stats: { value: string; label: string }[];
};

const FLOWS: Record<Key, Flow> = {
  new: {
    label: "New flow",
    sub: "Study Planner with Notsi",
    summary: "Notsi builds the plan from the student's real week. When the week changes or a session is missed, the flow loops back into studying instead of ending.",
    phases: [
      { name: "Onboard with Notsi", from: 0, to: 3 },
      { name: "First plan", from: 4, to: 6 },
      { name: "Daily study", from: 7, to: 9 },
      { name: "Week changes", from: 10, to: 10 },
      { name: "Missed session", from: 11, to: 11 },
      { name: "Habit", from: 12, to: 13 },
    ],
    nodes: [
      { id: "open", c: 0, r: 0, kind: "start", text: "Opens the app" },
      { id: "ask", c: 1, r: 0, kind: "system", text: "Notsi asks for the goal in a chat" },
      { id: "goal", c: 2, r: 0, kind: "action", text: "Shares the goal and exam date" },
      { id: "week", c: 3, r: 0, kind: "action", text: "Adds school, tuition and time per day" },
      { id: "build", c: 4, r: 0, kind: "system", text: "Builds a plan sized to real time" },
      { id: "preview", c: 5, r: 0, kind: "screen", text: "Week preview, with a reason for each session" },
      { id: "ok", c: 6, r: 0, kind: "decision", text: "Looks right?" },
      { id: "tweak", c: 6, r: 1, kind: "action", text: "Asks Notsi to tweak it" },
      { id: "today", c: 7, r: 0, kind: "screen", text: "Today: the next short session" },
      { id: "study", c: 8, r: 0, kind: "action", text: "Studies for 8–12 min" },
      { id: "done", c: 9, r: 0, kind: "screen", text: "Session done, progress updates" },
      { id: "changed", c: 10, r: 0, kind: "decision", text: "Week changed?" },
      { id: "move", c: 10, r: 1, kind: "action", text: "Drags a session or asks Notsi" },
      { id: "rebal", c: 10, r: 2, kind: "system", text: "Rest of the week rebalances" },
      { id: "missed", c: 11, r: 0, kind: "decision", text: "Missed a session?" },
      { id: "catch", c: 11, r: 1, kind: "system", text: "Catch-up card on the home screen" },
      { id: "apply", c: 11, r: 2, kind: "action", text: "Applies or tweaks the catch-up" },
      { id: "progress", c: 12, r: 0, kind: "screen", text: "Goal ring, streak and subject progress" },
      { id: "back", c: 13, r: 0, kind: "end", text: "Comes back tomorrow" },
    ],
    edges: [
      { a: "open", b: "ask" }, { a: "ask", b: "goal" }, { a: "goal", b: "week" }, { a: "week", b: "build" },
      { a: "build", b: "preview" }, { a: "preview", b: "ok" },
      { a: "ok", b: "tweak", label: "No" }, { a: "tweak", b: "build", back: true },
      { a: "ok", b: "today", label: "Yes" }, { a: "today", b: "study" }, { a: "study", b: "done" }, { a: "done", b: "changed" },
      { a: "changed", b: "move", label: "Yes" }, { a: "move", b: "rebal" }, { a: "rebal", b: "today", back: true },
      { a: "changed", b: "missed", label: "No" },
      { a: "missed", b: "catch", label: "Yes" }, { a: "catch", b: "apply" }, { a: "apply", b: "today", lane: 3, back: true },
      { a: "missed", b: "progress", label: "No" }, { a: "progress", b: "back" },
    ],
    stats: [
      { value: "0", label: "dead ends" },
      { value: "3", label: "ways back into studying" },
      { value: "1 step", label: "to change the plan" },
    ],
  },
  old: {
    label: "Old flow",
    sub: "Manual planner",
    summary: "The student builds and repairs the plan alone. Each branch, whether a clash, a short session or a missed day, leads out of the app.",
    phases: [
      { name: "Sign up", from: 0, to: 2 },
      { name: "Plan by hand", from: 3, to: 3 },
      { name: "Daily study", from: 4, to: 6 },
      { name: "Week changes", from: 7, to: 7 },
      { name: "Missed session", from: 8, to: 11 },
      { name: "Drop-off", from: 12, to: 12 },
    ],
    nodes: [
      { id: "dl", c: 0, r: 0, kind: "start", text: "Downloads the app" },
      { id: "signup", c: 1, r: 0, kind: "screen", text: "Sign-up form" },
      { id: "goals", c: 2, r: 0, kind: "screen", text: "Goal form: exams, subjects, targets", pain: "Never asks how much time they have" },
      { id: "manual", c: 3, r: 0, kind: "action", text: "Builds a timetable by hand, weeks ahead", pain: "Planning takes longer than studying" },
      { id: "list", c: 4, r: 0, kind: "screen", text: "Home: today's task list" },
      { id: "timer", c: 5, r: 0, kind: "action", text: "Starts the session timer" },
      { id: "fin", c: 6, r: 0, kind: "decision", text: "Session finished?" },
      { id: "short", c: 6, r: 1, kind: "drop", text: "Stops early, under 3 min" },
      { id: "clash", c: 7, r: 0, kind: "decision", text: "Clash with school or tuition?" },
      { id: "edit", c: 7, r: 1, kind: "action", text: "Edits each session by hand" },
      { id: "stale", c: 7, r: 2, kind: "drop", text: "Plan goes out of date" },
      { id: "miss", c: 8, r: 0, kind: "action", text: "Misses a session" },
      { id: "push", c: 9, r: 0, kind: "system", text: "Generic reminder push" },
      { id: "opens", c: 10, r: 0, kind: "decision", text: "Opens the app?" },
      { id: "ignore", c: 10, r: 1, kind: "drop", text: "Ignores the nudge" },
      { id: "pile", c: 11, r: 0, kind: "screen", text: "Overdue pile, nothing re-planned", pain: "Has to rebuild the plan alone" },
      { id: "quit", c: 12, r: 0, kind: "drop", text: "Gives up on the plan" },
    ],
    edges: [
      { a: "dl", b: "signup" }, { a: "signup", b: "goals" }, { a: "goals", b: "manual" }, { a: "manual", b: "list" },
      { a: "list", b: "timer" }, { a: "timer", b: "fin" },
      { a: "fin", b: "short", label: "No" }, { a: "fin", b: "clash", label: "Yes" },
      { a: "clash", b: "edit", label: "Yes" }, { a: "edit", b: "stale", label: "Too slow" }, { a: "edit", b: "miss", label: "Some weeks" },
      { a: "clash", b: "miss", label: "No" },
      { a: "miss", b: "push" }, { a: "push", b: "opens" },
      { a: "opens", b: "ignore", label: "No" }, { a: "opens", b: "pile", label: "Yes" }, { a: "pile", b: "quit" },
    ],
    stats: [
      { value: "4", label: "dead ends" },
      { value: "0", label: "ways back into studying" },
      { value: "By hand", label: "every plan change" },
    ],
  },
};

// Layout (px)
const NODE_W = 140, COL = 168, PAD = 10, TOP = 64;
const ROW_Y = [TOP + 44, TOP + 168, TOP + 292, TOP + 372]; // row centres; row 3 is the loop lane
const H: Record<Kind, number> = { start: 52, end: 52, screen: 72, action: 72, system: 72, decision: 60, drop: 60 };
const cx = (c: number) => PAD + c * COL + NODE_W / 2;
const BRAND = "#7322ff", LINE = "#c4b3dd", MUTED = "#7d7192";

type Pt = [number, number];
function roundedPath(pts: Pt[], r = 10) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const d1 = Math.hypot(x - px, y - py), d2 = Math.hypot(nx - x, ny - y), k = Math.min(r, d1 / 2, d2 / 2);
    d += ` L${x - ((x - px) / d1) * k},${y - ((y - py) / d1) * k} Q${x},${y} ${x + ((nx - x) / d2) * k},${y + ((ny - y) / d2) * k}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx},${ly}`;
}

function route(A: Node, B: Node, lane?: number): Pt[] {
  const ax = cx(A.c), ay = ROW_Y[A.r], bx = cx(B.c), by = ROW_Y[B.r];
  const aB = ay + H[A.kind] / 2, bB = by + H[B.kind] / 2, aR = ax + NODE_W / 2, bL = bx - NODE_W / 2;
  if (lane !== undefined) return [[ax, aB], [ax, ROW_Y[lane]], [bx, ROW_Y[lane]], [bx, bB]];
  if (A.r === B.r) return [[aR, ay], [bL, by]];
  if (B.r > A.r && A.c === B.c) return [[ax, aB], [bx, by - H[B.kind] / 2]];
  if (B.r < A.r && B.c < A.c) return [[ax - NODE_W / 2, ay], [bx, ay], [bx, bB]];
  return [[aR, ay], [bx, ay], [bx, bB]]; // up and to the right
}

function NodeBox({ n, tone }: { n: Node; tone: Key }) {
  const h = H[n.kind];
  const style = { left: cx(n.c) - NODE_W / 2, top: ROW_Y[n.r] - h / 2, width: NODE_W, height: h };
  const base = "absolute flex flex-col justify-center px-3 text-[12px] leading-snug";
  const eyebrow = (t: string, cls = "text-muted") => <span className={`mb-0.5 text-[10px] font-medium uppercase tracking-wide ${cls}`}>{t}</span>;
  switch (n.kind) {
    case "start":
    case "end": {
      const strong = n.kind === "end" || tone === "new";
      return (
        <div style={style} className={`${base} items-center rounded-full text-center font-medium ${strong ? "bg-brand text-white" : "bg-ink-soft text-white"}`}>
          {n.text}
        </div>
      );
    }
    case "screen":
      return <div style={style} className={`${base} rounded-xl bg-white text-ink ring-1 ring-lilac-100`}>{eyebrow("Screen")}{n.text}</div>;
    case "action":
      return <div style={style} className={`${base} rounded-xl bg-canvas text-ink-soft`}>{eyebrow("Student")}{n.text}</div>;
    case "system":
      return tone === "new"
        ? <div style={style} className={`${base} rounded-xl bg-brand/10 text-brand-800`}>{eyebrow("Notsi", "text-brand")}{n.text}</div>
        : <div style={style} className={`${base} rounded-xl bg-canvas text-ink-soft`}>{eyebrow("App")}{n.text}</div>;
    case "decision":
      return (
        <div style={{ ...style, clipPath: "polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)" }}
          className={`${base} items-center bg-lilac-100/70 px-5 text-center font-medium text-ink`}>
          {n.text}
        </div>
      );
    case "drop":
      return (
        <div style={style} className={`${base} items-center rounded-xl border border-dashed border-muted/60 bg-white text-center text-muted`}>
          <span className="mb-0.5 text-[10px] font-medium uppercase tracking-wide">✕ Drop-off</span>
          {n.text}
        </div>
      );
  }
}

const ORDER: Key[] = ["new", "old"];

export default function UserFlow() {
  const [tab, setTab] = useState<Key>("new");
  const F = FLOWS[tab];
  const byId = Object.fromEntries(F.nodes.map((n) => [n.id, n]));
  const cols = Math.max(...F.nodes.map((n) => n.c)) + 1;
  const W = PAD * 2 + (cols - 1) * COL + NODE_W;
  const usesLane = F.edges.some((e) => e.lane !== undefined);
  const maxRow = Math.max(...F.nodes.map((n) => n.r));
  const HEIGHT = (usesLane ? ROW_Y[3] : ROW_Y[maxRow] + 36) + 24;

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="User flow" className="inline-flex rounded-full bg-canvas p-1">
          {ORDER.map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${tab === k ? "bg-white text-brand-700 shadow-sm ring-1 ring-ink/5" : "text-muted hover:text-ink"}`}>
              {FLOWS[k].label}
            </button>
          ))}
        </div>
        <dl className="flex flex-wrap gap-2">
          {F.stats.map((s) => (
            <div key={s.label} className="flex items-baseline gap-1.5 rounded-full bg-canvas px-3 py-1 text-xs text-muted">
              <dt className="sr-only">{s.label}</dt>
              <dd className={`text-sm font-semibold ${tab === "new" ? "text-brand-700" : "text-ink"}`}>{s.value}</dd>
              <span aria-hidden="true">{s.label}</span>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        <span className="font-medium text-ink">{F.sub}.</span> {F.summary}
      </p>

      <div className="mt-5">
        <HScroll label="User flow" id="user-flow" step={COL * 3}>
          <div className="relative" style={{ width: W, height: HEIGHT }} role="img"
            aria-label={`${F.label}: ${F.nodes.map((n) => n.text).join(", then ")}.`}>
            {/* phase bands */}
            {F.phases.map((p, i) => {
              const left = cx(p.from) - NODE_W / 2 - 8, width = (p.to - p.from) * COL + NODE_W + 16;
              return (
                <div key={p.name} className={`absolute top-0 bottom-0 rounded-2xl ${i % 2 === 0 ? "bg-[#fbf8ff]" : ""}`} style={{ left, width }}>
                  <p className="px-3 pt-3 text-[11px] font-medium uppercase tracking-wide text-muted">
                    <span className="mr-1.5 font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>{p.name}
                  </p>
                </div>
              );
            })}

            {/* connectors */}
            <svg width={W} height={HEIGHT} className="absolute inset-0" aria-hidden="true">
              <defs>
                {[["line", LINE], ["back", BRAND], ["drop", MUTED]].map(([id, c]) => (
                  <marker key={id} id={`uf-${tab}-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0,1 L9,5 L0,9 z" fill={c} />
                  </marker>
                ))}
              </defs>
              {F.edges.map((e) => {
                const B = byId[e.b], toDrop = B.kind === "drop";
                const kind = e.back ? "back" : toDrop ? "drop" : "line";
                return (
                  <path key={e.a + e.b} d={roundedPath(route(byId[e.a], B, e.lane))} fill="none"
                    stroke={e.back ? BRAND : toDrop ? MUTED : LINE} strokeOpacity={toDrop ? 0.6 : 1} strokeWidth={e.back ? 1.75 : 1.5}
                    strokeDasharray={toDrop ? "4 4" : undefined} markerEnd={`url(#uf-${tab}-${kind})`} />
                );
              })}
            </svg>

            {/* edge labels (Yes / No …), placed on the first segment */}
            {F.edges.filter((e) => e.label).map((e) => {
              const pts = route(byId[e.a], byId[e.b], e.lane);
              const [[x0, y0], [x1, y1]] = pts;
              const vertical = x0 === x1;
              const style = vertical ? { left: x0 + 6, top: (y0 + y1) / 2 - 9 } : { left: (x0 + x1) / 2, top: y0 - 22, transform: "translateX(-50%)" };
              return (
                <span key={e.a + e.b + "l"} style={style} className="absolute whitespace-nowrap rounded-full bg-white px-1.5 text-[10px] font-medium text-muted ring-1 ring-lilac-100">
                  {e.label}
                </span>
              );
            })}

            {F.nodes.map((n) => <NodeBox key={n.id} n={n} tone={tab} />)}

            {/* pain points under old-flow steps */}
            {F.nodes.filter((n) => n.pain).map((n) => (
              <p key={n.id + "p"} className="absolute text-[11px] leading-snug text-muted" style={{ left: cx(n.c) - NODE_W / 2, top: ROW_Y[n.r] + H[n.kind] / 2 + 10, width: NODE_W }}>
                <span className="mr-1 font-semibold text-ink-soft">!</span>{n.pain}
              </p>
            ))}
          </div>
        </HScroll>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-white ring-1 ring-lilac-100" />Screen</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-canvas ring-1 ring-ink/5" />Student action</span>
        {tab === "new" && <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-brand/15" />Notsi</span>}
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 bg-lilac-100" style={{ clipPath: "polygon(4px 0, calc(100% - 4px) 0, 100% 50%, calc(100% - 4px) 100%, 4px 100%, 0 50%)" }} />Decision</span>
        {tab === "new"
          ? <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2" style={{ borderColor: BRAND }} />Way back into studying</span>
          : <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded border border-dashed border-muted/60" />Drop-off</span>}
      </div>
    </div>
  );
}
