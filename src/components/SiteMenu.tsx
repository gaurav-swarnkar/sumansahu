import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import ContactPanel from "./ContactPanel";

/** The site's main pages, in menu order. */
const items = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects", also: "/project/" },
  { to: "/blog", label: "Blog", also: "/blog/" },
  { to: "/about", label: "My Journey" },
];

/**
 * Hamburger button that opens the site menu, a small card in the corner where the button
 * is. The page decides where the button sits (className).
 */
export default function SiteMenu({ className = "" }: { className?: string }) {
  const { pathname } = useLocation();
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const close = () => dialog.current?.close();
  const open = () => {
    // The card opens around the button, so its close button lands on the same spot
    const spot = button.current!.getBoundingClientRect();
    dialog.current!.style.top = `${Math.max(8, spot.top - 8)}px`;
    dialog.current!.style.right = `${Math.max(8, document.documentElement.clientWidth - spot.right - 8)}px`;
    dialog.current!.showModal();
    setIsOpen(true);
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={open}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`group pointer-events-auto relative flex size-10 shrink-0 flex-col items-center justify-center gap-[6px] rounded-full bg-white text-ink shadow-[0_2px_10px_rgba(43,43,48,0.12)] transition-colors duration-300 after:absolute after:-inset-1 hover:bg-brand hover:text-white ${className}`}
      >
        <span aria-hidden="true" className="h-[2px] w-[18px] rounded-full bg-current" />
        <span aria-hidden="true" className="h-[2px] w-[18px] origin-right rounded-full bg-current transition-transform duration-300 group-hover:scale-x-60" />
      </button>

      {createPortal(
        <>
          <dialog
            ref={dialog}
            role="dialog"
            aria-label="Menu"
            onClose={() => setIsOpen(false)}
            onClick={(e) => e.target === e.currentTarget && close()}
            className="menu-card"
          >
            <div className="flex items-center justify-between pl-3">
              <p className="text-sm font-medium text-muted">Menu</p>
              <button type="button" onClick={close} aria-label="Close menu" className="relative flex size-10 items-center justify-center rounded-full text-ink transition-colors after:absolute after:-inset-1 hover:bg-cream hover:text-brand">
                <svg viewBox="0 0 16 16" className="size-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
            </div>
            <nav aria-label="Main">
              <ul>
                {items.map((item) => {
                  const isCurrent = pathname === item.to || (!!item.also && pathname.startsWith(item.also));
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={close}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex min-h-11 items-center rounded-xl px-3 text-base font-medium transition-colors hover:bg-cream/70 hover:text-brand ${isCurrent ? "text-brand" : "text-ink"}`}
                      >
                        {item.label}
                        {isCurrent && <span aria-hidden="true" className="ml-auto size-1.5 rounded-full bg-brand" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button
              type="button"
              onClick={() => {
                close();
                setIsContactOpen(true);
              }}
              className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-3 text-base font-medium text-white transition-colors hover:bg-brand-600"
            >
              Let's connect
            </button>
          </dialog>
          <ContactPanel open={isContactOpen} onClose={() => setIsContactOpen(false)} />
        </>,
        document.body,
      )}
    </>
  );
}
