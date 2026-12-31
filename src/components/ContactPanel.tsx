import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck, faCopy, faEnvelope, faPaperPlane, faPhone, faXmark, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import photo from "../assets/images/common/suman-sahu-small.webp";
import { CONTACT } from "../data/contact";
import { PROFILES } from "../data/seo";
import MessageDialog from "./MessageDialog";

const profiles = [
  { label: "LinkedIn", href: PROFILES.linkedin },
  { label: "Behance", href: PROFILES.behance },
  { label: "Medium", href: PROFILES.medium },
];

/**
 * "Let's connect": every way to reach Suman, in a sheet from the right (the whole screen
 * on phones). "Send a message" opens the form in a popup on top of it.
 */
export default function ContactPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);

  return createPortal(
    <>
      <dialog
        ref={dialog}
        role="dialog"
        aria-labelledby={titleId}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="side-sheet"
      >
        <div className="flex min-h-full flex-col px-6 pb-6 pt-[clamp(12px,3vh,32px)] sm:px-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <img src={photo} alt="" width="56" height="56" className="size-14 rounded-full bg-cream object-cover" />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-[22px] font-semibold leading-tight tracking-[-0.02em]">Let's connect</h2>
              <p className="text-[14px] text-muted sm:text-[15px]">Suman Sahu, Product Designer</p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close contact panel"
              className="-mr-1 flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand transition-colors hover:bg-brand hover:text-white"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsWriting(true)}
            aria-haspopup="dialog"
            className="mt-[clamp(16px,4vh,36px)] flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-brand px-6 text-base font-semibold text-white transition-colors hover:bg-brand-600"
          >
            <FontAwesomeIcon icon={faPaperPlane} className="text-sm" aria-hidden="true" />
            Send a message
          </button>

          <ul className="mt-[clamp(8px,2vh,20px)] divide-y divide-ink/10">
            <ContactRow icon={faWhatsapp} label="WhatsApp" value="Start a chat" href={CONTACT.whatsapp} newTab />
            <ContactRow icon={faEnvelope} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} copy={CONTACT.email} />
            <ContactRow icon={faPhone} label="Phone" value={CONTACT.phone} href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} copy={CONTACT.phone} />
          </ul>

          <ul aria-label="Profiles" className="mt-auto flex flex-wrap gap-2 pt-6">
            {profiles.map((profile) => (
              <li key={profile.label}>
                <a
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center rounded-full border border-ink/15 px-4 text-[15px] font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand"
                >
                  {profile.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
      <MessageDialog open={isWriting} onClose={() => setIsWriting(false)} />
    </>,
    document.body,
  );
}

type ContactRowProps = { icon: IconDefinition; label: string; value: ReactNode; href: string; newTab?: boolean; copy?: string };

/** One way to get in touch. With `copy`, a button beside it copies the address. */
function ContactRow({ icon, label, value, href, newTab, copy }: ContactRowProps) {
  const [isCopied, setIsCopied] = useState(false);

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(copy!);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // The address is on screen, so it can still be selected by hand
    }
  };

  return (
    <li className="flex items-center gap-2">
      <a href={href} {...(newTab && { target: "_blank", rel: "noopener noreferrer" })} className="group flex min-h-16 min-w-0 flex-1 items-center gap-4 py-2 transition-colors hover:text-brand">
        <FontAwesomeIcon icon={icon} className="w-6 shrink-0 text-xl text-brand" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted">{label}</span>
          <span className="block break-words text-base font-semibold leading-snug">{value}</span>
        </span>
        {!copy && <FontAwesomeIcon icon={faArrowRight} className="mr-3.5 text-sm text-muted transition-transform group-hover:translate-x-1" aria-hidden="true" />}
      </a>
      {copy && (
        <button type="button" onClick={copyValue} aria-label={`Copy ${label.toLowerCase()}`} title={isCopied ? "Copied" : "Copy"} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-brand">
          <FontAwesomeIcon icon={isCopied ? faCheck : faCopy} />
        </button>
      )}
      {copy && <span role="status" className="sr-only">{isCopied ? "Copied" : ""}</span>}
    </li>
  );
}
