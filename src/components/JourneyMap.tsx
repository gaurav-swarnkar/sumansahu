import { useState, type ReactNode } from "react";
import HScroll from "./HScroll";

/*
 * Study Planner user journey map: New journey (with Notsi) vs Old journey (today), as tabs.
 * Theme colours only: brand purple for the new journey, muted ink for the old one.
 * Same six stages in both, so columns line up. Rows: student actions, touchpoints, experience (emotion curve),
 * pain points / how it's solved, and KPIs. "Compare" overlays the other journey's emotion curve as a dashed line.
 * Content comes from this case study: journey stages, the five solutions and the measured results.
 * To edit: change STAGES / JOURNEYS below. mood is 0 (very low) to 4 (very high).
 */

type Key = "old" | "new";
const STAGES = ["Set goals", "Make a plan", "Start studying", "Life gets in", "Miss a session", "Keep going"];

type Col = { action: string; touch: string; feeling: string; mood: number; note: string; kpi: string };
const JOURNEYS: Record<Key, { label: string; sub: string; noteRow: string; tone: "old" | "new"; cols: Col[] }> = {
  old: {
    label: "Old journey",
    sub: "Manual planner, today",
    noteRow: "Pain points",
    tone: "old",
    cols: [
      { action: "Lists exams, subjects and targets with high motivation", touch: "Sign-up, goal form", feeling: "Motivated", mood: 3.3, note: "Goals are set without knowing how much time they really have", kpi: "Sign-ups" },
      { action: "Builds an ambitious plan by hand, weeks ahead", touch: "Manual timetable, calendar", feeling: "Overwhelmed", mood: 2.0, note: "Planning takes longer than studying; too many subjects to fit", kpi: "Plans created" },
      { action: "First sessions go well while the plan still fits", touch: "Session timer, notes", feeling: "Hopeful", mood: 2.8, note: "Sessions stay short and shallow", kpi: "Avg session: under 3 min" },
      { action: "School, tuition and activities clash with planned sessions", touch: "School timetable, phone calendar", feeling: "Stressed", mood: 1.4, note: "The plan is rigid and can't adapt to the week", kpi: "Sessions moved" },
      { action: "Work piles up and there is no easy way to re-plan", touch: "Reminders, push notifications", feeling: "Frustrated", mood: 0.6, note: "One missed session cascades into falling behind", kpi: "Missed sessions" },
      { action: "The plan is abandoned and the routine fades", touch: "Re-engagement emails", feeling: "Gives up", mood: 0.3, note: "97% rely on nudges; only 3% keep going on their own", kpi: "Day-7 retention: 1 in 10" },
    ],
  },
  new: {
    label: "New journey",
    sub: "Study Planner with Notsi",
    noteRow: "How it's solved",
    tone: "new",
    cols: [
      { action: "Tells Notsi their goal in one message", touch: "Notsi onboarding chat", feeling: "Curious, excited", mood: 3.3, note: "Notsi asks just two things: the goal and the week", kpi: "Onboarding completion" },
      { action: "Shares their week; Notsi builds the first plan live", touch: "Notsi, weekly calendar", feeling: "Confident", mood: 3.5, note: "Plans sized to real time, with each day's load capped", kpi: "Time to first plan" },
      { action: "Follows short sessions placed in the gaps of the day", touch: "Today view, session timer", feeling: "Focused", mood: 3.7, note: "Sessions fit around school, tuition and activities", kpi: "Sessions: 8–12 min (3×)" },
      { action: "Drags a session or asks Notsi to rebalance the week", touch: "Calendar drag, Notsi", feeling: "In control", mood: 3.0, note: "Change the plan in one step; the rest adjusts", kpi: "Plan changes per week" },
      { action: "Gets a catch-up plan to apply or tweak", touch: "Home nudge, catch-up card", feeling: "Relieved", mood: 2.7, note: "Missed sessions are rescheduled, not lost", kpi: "Sessions recovered" },
      { action: "Sees streaks and weekly goal progress, comes back daily", touch: "Goal ring, streaks, progress", feeling: "Satisfied", mood: 3.9, note: "Progress you can see turns studying into a habit", kpi: "Day-7 retention: 37%" },
    ],
  },
};

const MOOD_H = 170; // experience row height (px)
const yFor = (mood: number) => 34 + (1 - mood / 4) * (MOOD_H - 80); // y of the curve (face centre) for a mood
const COL_W = 196, GAP = 8, SPAN_W = 6 * COL_W + 5 * GAP; // fixed block widths; the map scrolls sideways
const cx = (i: number) => i * (COL_W + GAP) + COL_W / 2; // stage centre, px from the left of the experience block
const TONE = { new: "#5e4b43", old: "#a8978e" }; // theme: brand, and a light walnut

// Smooth path through stage centres (px)
function curve(moods: number[]) {
  const pts = moods.map((m, i) => [cx(i), yFor(m)] as const);
  const all = [[0, pts[0][1]] as const, ...pts, [SPAN_W, pts[pts.length - 1][1]] as const];
  let d = `M${all[0][0]},${all[0][1]}`;
  for (let i = 1; i < all.length; i++) {
    const [x0, y0] = all[i - 1], [x1, y1] = all[i], mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return d;
}

function Face({ mood, color }: { mood: number; color: string }) {
  const mouth = mood >= 2.8 ? "M7 13 Q11 16.5 15 13" : mood >= 1.6 ? "M7.5 14 H14.5" : "M7 15.5 Q11 12 15 15.5";
  return (
    <svg viewBox="0 0 22 22" className="size-6" aria-hidden="true">
      <circle cx="11" cy="11" r="10" fill="#fff" stroke={color} strokeWidth="1.5" />
      <circle cx="8" cy="9" r="1.1" fill={color} />
      <circle cx="14" cy="9" r="1.1" fill={color} />
      <path d={mouth} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const ORDER: Key[] = ["new", "old"];

export default function JourneyMap() {
  const [tab, setTab] = useState<Key>("new");
  const [compare, setCompare] = useState(true);

  const J = JOURNEYS[tab];
  const other = JOURNEYS[tab === "new" ? "old" : "new"];
  const color = TONE[tab];

  const label = "sticky left-0 z-10 bg-white py-2 pr-3 text-[11px] font-medium uppercase tracking-wide text-muted shadow-[-24px_0_0_0_#fff,0_8px_0_0_#fff,-24px_8px_0_0_#fff,10px_0_12px_-10px_rgba(46,31,27,0.12)]";
  const block = "h-full rounded-xl bg-canvas px-4 py-3.5 text-[13px] leading-relaxed text-ink-soft";
  const row = (name: string, children: ReactNode) => (
    <>
      <div className={`${label} flex items-start pt-5`}>{name}</div>
      {children}
    </>
  );

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Journey" className="inline-flex rounded-full bg-canvas p-1">
          {ORDER.map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${tab === k ? "bg-white text-brand-700 shadow-sm ring-1 ring-ink/5" : "text-muted hover:text-ink"}`}>
              {JOURNEYS[k].label}
            </button>
          ))}
        </div>
        <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="size-4 cursor-pointer accent-[#5e4b43]" />
          Compare with the {other.label.toLowerCase()}
        </label>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        <span className="font-medium text-ink">{J.sub}.</span>{" "}
        {tab === "old" ? "Motivation is highest on day one and falls with every clash and missed session." : "The plan bends with the week, so the low points are shallower and the journey ends in a habit."}
      </p>

      <div className="mt-5">
      <HScroll label="Journey map" id="journey-map" step={(COL_W + GAP) * 2}>
        <div className="grid w-max gap-2" style={{ gridTemplateColumns: `96px repeat(6, ${COL_W}px)` }}>
          {/* Stages: light chevrons with step numbers */}
          <div className={`${label} flex items-center`}>Stage</div>
          {STAGES.map((s, i) => (
            <div key={s} className="flex h-12 items-center gap-2 bg-cream/60 pl-6 pr-4 text-sm font-medium text-ink"
              style={{ clipPath: i < 5 ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)" : "polygon(0 0, 100% 0, 100% 100%, 0 100%, 12px 50%)", ...(i === 0 ? { clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)", borderRadius: "12px 0 0 12px", paddingLeft: 16 } : {}), ...(i === 5 ? { borderRadius: "0 12px 12px 0" } : {}) }}>
              <span className="text-[11px] font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>
              {s}
            </div>
          ))}

          {row("Student actions", <>{J.cols.map((c, i) => <div key={i} className={block}>{c.action}</div>)}</>)}
          {row("Touchpoints", <>{J.cols.map((c, i) => <div key={i} className={`${block} text-muted`}>{c.touch}</div>)}</>)}

          {/* Experience: one block across all stages, faces sit on the curve */}
          {row("Experience", <>
            <div className="relative col-span-6 rounded-xl bg-canvas" style={{ height: MOOD_H }}>
              {/* faint column guides at each stage centre */}
              {STAGES.map((s, i) => <div key={s} aria-hidden="true" className="absolute inset-y-3 border-l border-dashed border-cream" style={{ left: cx(i) }} />)}
              <svg viewBox={`0 0 ${SPAN_W} ${MOOD_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
                {compare && (
                  <path d={curve(other.cols.map((c) => c.mood))} fill="none" stroke={TONE[tab === "new" ? "old" : "new"]} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 5" />
                )}
                <path d={`${curve(J.cols.map((c) => c.mood))} L${SPAN_W},${MOOD_H} L0,${MOOD_H} Z`} fill={color} fillOpacity="0.05" />
                <path d={curve(J.cols.map((c) => c.mood))} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
              </svg>
              {J.cols.map((c, i) => {
                const above = c.mood < 3;
                return (
                  <div key={i} className="absolute size-6 -translate-x-1/2 -translate-y-1/2" style={{ left: cx(i), top: yFor(c.mood) }}>
                    <Face mood={c.mood} color={color} />
                    <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/80 px-2 text-[12px] font-medium text-ink ${above ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>{c.feeling}</span>
                  </div>
                );
              })}
            </div>
          </>)}

          {row(J.noteRow, <>
            {J.cols.map((c, i) => (
              <div key={i} className={`${block} flex gap-2.5`}><span className="mt-[7px] size-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />{c.note}</div>
            ))}
          </>)}

          {row("KPIs", <>
            {J.cols.map((c, i) => {
              const measured = /\d/.test(c.kpi);
              return <div key={i} className={`${block} ${measured ? "font-semibold text-brand-700" : "text-muted"}`}>{c.kpi}</div>;
            })}
          </>)}
        </div>
      </HScroll>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2" style={{ borderColor: color }} />{J.label}</span>
        {compare && <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: TONE[tab === "new" ? "old" : "new"] }} />{other.label}</span>}
        <span>KPIs in purple are measured (session length, Day-7 retention). Drag the map or use the bar to see every stage.</span>
      </div>
    </div>
  );
}
