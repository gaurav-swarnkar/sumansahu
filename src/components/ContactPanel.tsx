import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faPhone, faXmark, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { faBehance, faLinkedinIn, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import photo from "../assets/images/common/suman-sahu-contact.webp";
import { CONTACT } from "../data/contact";
import { PROFILES } from "../data/seo";

const socials = [
  { label: "LinkedIn", href: PROFILES.linkedin, icon: faLinkedinIn },
  { label: "Behance", href: PROFILES.behance, icon: faBehance },
  { label: "Medium", href: PROFILES.medium, icon: null },
  { label: "WhatsApp", href: CONTACT.whatsapp, icon: faWhatsapp },
];

/**
 * "Let's connect": photo and social icons on red, email and phone below. A sheet from the
 * right, the whole screen on phones. The photo shrinks with the height of the screen, and on
 * phones held sideways the two halves stand next to each other.
 */
export default function ContactPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);

  return createPortal(
    <dialog
      ref={dialog}
      role="dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="side-sheet contact-sheet"
    >
      <div className="contact-halves flex min-h-full flex-col">
        <div className="flex flex-col items-center justify-center gap-[clamp(16px,3.5vh,32px)] bg-gradient-to-br from-brand via-brand-600 to-brand-900 px-6 py-[clamp(24px,5vh,48px)]">
          <div className="size-[clamp(112px,25vh,208px)] overflow-hidden rounded-full border-2 border-white/30 bg-white/10 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
            <img src={photo} alt="Suman Sahu" width="480" height="480" className="size-full object-cover" />
          </div>
          <ul className="flex justify-center gap-3 sm:gap-4">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} (opens in a new tab)`}
                  title={social.label}
                  className="flex size-12 items-center justify-center rounded-full bg-white/20 text-xl text-white transition-colors hover:bg-white hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {social.icon ? <FontAwesomeIcon icon={social.icon} /> : <MediumIcon />}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-1 flex-col gap-[clamp(12px,2vh,16px)] px-6 py-[clamp(20px,4vh,40px)] sm:px-10">
          <h2 id={titleId} className="mb-[clamp(4px,1.5vh,16px)] text-center text-lg font-medium text-ink-soft">Let's connect and collaborate.</h2>
          <ContactCard icon={faEnvelope} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
          <ContactCard icon={faPhone} label="Phone" value={CONTACT.phone} href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} />
        </div>
      </div>

      <button
        type="button"
        onClick={() => dialog.current?.close()}
        aria-label="Close contact panel"
        className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white text-brand transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </dialog>,
    document.body,
  );
}

/** Drawn here because the icon set still has the old Medium logo, cut off on one side. */
function MediumIcon() {
  return (
    <svg viewBox="0 0 24 14" className="w-6" fill="currentColor" aria-hidden="true">
      <circle cx="6.8" cy="7" r="6.8" />
      <ellipse cx="17.6" cy="7" rx="3.4" ry="6.4" />
      <ellipse cx="22.8" cy="7" rx="1.2" ry="5.7" />
    </svg>
  );
}

function ContactCard({ icon, label, value, href }: { icon: IconDefinition; label: string; value: string; href: string }) {
  return (
    <a href={href} className="flex items-center gap-4 rounded-xl bg-brand/5 px-4 py-3.5 transition-colors hover:bg-brand/10 sm:px-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <FontAwesomeIcon icon={icon} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-muted">{label}</span>
        <span className="block break-words text-[17px] font-semibold leading-snug text-ink">{value}</span>
      </span>
    </a>
  );
}
