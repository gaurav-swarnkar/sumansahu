import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import PrototypeFrame from "./PrototypeFrame";

/*
 * Tabbed, clickable prototype viewer (e.g. After / Before).
 * Each tab loads one HTML page from public/prototypes/ that visitors can click through.
 * "Full screen" opens an overlay on top of the page (close with ✕, Esc or a click on the backdrop).
 * Usage:
 *   <PrototypeShowcase tabs={[{ label: "After", page: "study-planner/onboarding-after.html", caption: "..." }]} />
 */
export type ShowcaseTab = { label: string; page: string; caption: string };

const RATIO = 1440 / 1024; // prototype canvas

function Tabs({ tabs, active, onPick, label, dark = false }: { tabs: ShowcaseTab[]; active: number; onPick: (i: number) => void; label: string; dark?: boolean }) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex rounded-full p-1 ${dark ? "bg-white/10" : "bg-ink/5"}`}>
      {tabs.map((t, i) => (
        <button
          key={t.label}
          role="tab"
          aria-selected={i === active}
          onClick={() => onPick(i)}
          className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
            i === active ? (dark ? "bg-surface text-ink" : "bg-brand-800 text-white shadow-sm") : dark ? "text-white/70 hover:text-white" : "text-ink/70 hover:text-ink"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default function PrototypeShowcase({ tabs, title = "Interactive prototype" }: { tabs: ShowcaseTab[]; title?: string }) {
  const [active, setActive] = useState(0);
  // Bumping the key reloads the iframe, which restarts the flow from step one.
  const [reloads, setReloads] = useState(0);
  const [full, setFull] = useState(false);
  const [fitWidth, setFitWidth] = useState(0);
  const tab = tabs[active];

  // Full screen: fit the 1440 × 1024 canvas inside the window, lock page scroll, close on Esc.
  useEffect(() => {
    if (!full) return;
    const fit = () => setFitWidth(Math.min(window.innerWidth - 32, (window.innerHeight - 96) * RATIO));
    fit();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("resize", fit);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("resize", fit);
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={tabs} active={active} onPick={setActive} label={title} />
        <div className="flex items-center gap-3 text-xs text-ink/65">
          <span className="inline-flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live — click through it
          </span>
          <button onClick={() => setReloads((n) => n + 1)} className="rounded-full px-2 py-1 underline-offset-2 hover:text-ink hover:underline">
            ↺ Restart
          </button>
          <button onClick={() => setFull(true)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 underline-offset-2 hover:text-ink hover:underline">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8" />
            </svg>
            Full screen
          </button>
        </div>
      </div>

      {/* Inline frame is unmounted while full screen is open, so only one copy of the flow runs */}
      {full ? (
        <div className="w-full rounded-2xl bg-ink/5" style={{ aspectRatio: "1440 / 1024" }} />
      ) : (
        <PrototypeFrame key={`${tab.page}-${reloads}`} page={tab.page} title={`${tab.label}: ${title}`} interactive />
      )}

      <p className="mt-3 text-sm leading-relaxed text-ink/70">{tab.caption}</p>

      {full &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} — full screen`}
            className="fixed inset-0 z-[1000] flex flex-col items-center bg-[#040d2d]/90 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setFull(false)}
          >
            <div className="flex w-full items-center justify-between gap-3 px-4 py-4 sm:px-6" style={{ maxWidth: fitWidth ? fitWidth + 32 : undefined }}>
              <Tabs tabs={tabs} active={active} onPick={setActive} label={title} dark />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReloads((n) => n + 1)}
                  className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Restart"
                >
                  ↺<span className="hidden sm:inline"> Restart</span>
                </button>
                <button
                  onClick={() => setFull(false)}
                  aria-label="Close full screen"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-sm transition-transform hover:scale-[1.03]"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M2 2l8 8M10 2l-8 8" />
                  </svg>
                  Close
                  <kbd className="hidden rounded bg-ink/10 px-1.5 text-[11px] font-medium text-ink/70 sm:inline">Esc</kbd>
                </button>
              </div>
            </div>
            <div className="flex w-full flex-1 flex-col items-center justify-center px-4 pb-4 sm:justify-start" onClick={(e) => e.target === e.currentTarget && setFull(false)}>
              {fitWidth > 0 && (
                <div style={{ width: fitWidth }}>
                  <PrototypeFrame key={`full-${tab.page}-${reloads}`} page={tab.page} title={`${tab.label}: ${title}`} interactive className="shadow-2xl" />
                </div>
              )}
              <p className="mt-4 text-center text-xs text-white/50 sm:hidden">Rotate your phone for a bigger view</p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
