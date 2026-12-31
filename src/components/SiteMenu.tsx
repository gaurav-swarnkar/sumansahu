import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import ConnectButton from "./ConnectButton";

/** The site's main pages, in menu order. */
const items = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects", also: "/project/" },
  { to: "/blog", label: "Blog", also: "/blog/" },
  { to: "/about", label: "My Journey" },
];

/**
 * Hamburger button that opens the site menu: a sheet from the right on desktop, the
 * whole screen on phones. The page decides where the button sits (className).
 */
export default function SiteMenu({ className = "" }: { className?: string }) {
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const close = () => dialog.current?.close();
  const open = () => {
    dialog.current?.showModal();
    setIsOpen(true);
  };

  // The page behind stays still while the menu is open
  useEffect(() => {
    if (!isOpen) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [isOpen]);

  return (
    <>
      <button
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
            className="site-menu"
          >
            <div className="flex h-full flex-col px-6 pb-10 pt-5 sm:px-12 sm:pt-8">
              <div className="flex items-center justify-between">
                <p className="text-[17px] font-semibold tracking-tight">Suman Sahu</p>
                <button type="button" onClick={close} aria-label="Close menu" className="-mr-1 flex size-11 items-center justify-center rounded-full bg-cream text-brand transition-colors hover:bg-brand hover:text-white">
                  <svg viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M3 3l10 10M13 3L3 13" />
                  </svg>
                </button>
              </div>

              <nav aria-label="Main" className="my-auto py-8">
                <ul className="flex flex-col gap-3">
                  {items.map((item) => {
                    const isCurrent = pathname === item.to || (!!item.also && pathname.startsWith(item.also));
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          onClick={close}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`inline-flex items-center gap-4 py-1.5 text-[clamp(36px,9vw,48px)] font-semibold leading-tight tracking-[-0.025em] transition-colors hover:text-brand ${isCurrent ? "text-brand" : "text-ink"}`}
                        >
                          {item.label}
                          {isCurrent && <span aria-hidden="true" className="size-2.5 rounded-full bg-brand" />}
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
                className="self-start rounded-full bg-brand px-6 py-3.5 text-base font-semibold leading-none text-white transition-colors hover:bg-brand-600"
              >
                Let's connect
              </button>
            </div>
          </dialog>
          <ConnectButton hotspot={false} desktopButton={false} mobileButton={false} open={isContactOpen} onOpenChange={setIsContactOpen} />
        </>,
        document.body,
      )}
    </>
  );
}
