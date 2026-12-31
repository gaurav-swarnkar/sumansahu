import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { CONTACT } from "../data/contact";
import { sendMessage, type Message } from "../lib/sendMessage";

const field = "mt-1.5 block w-full rounded-xl border border-ink/25 bg-surface px-4 py-2.5 text-base text-ink transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25";
const label = "block text-[15px] font-medium text-ink";

/** The message form, in a popup. What was typed stays when the popup is closed by accident. */
export default function MessageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"writing" | "sending" | "sent">("writing");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);

  const close = () => dialog.current?.close();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Message;
    setState("sending");
    setError("");
    try {
      await sendMessage(values);
      setState("sent");
    } catch (reason) {
      setError((reason as Error).message);
      setState("writing");
    }
  };

  return (
    <dialog
      ref={dialog}
      role="dialog"
      aria-labelledby={titleId}
      onClose={() => {
        if (state === "sent") setState("writing");
        setError("");
        onClose();
      }}
      className="popup"
    >
      <div className="px-5 pb-5 pt-4 sm:px-8 sm:pb-8 sm:pt-7">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-semibold tracking-[-0.02em]">{state === "sent" ? "Message sent" : "Send a message"}</h2>
          <button type="button" onClick={close} aria-label="Close message form" className="-mr-1 flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand transition-colors hover:bg-brand hover:text-white">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {state === "sent" ? (
          <div role="status">
            <p className="mt-3 text-[17px] text-ink-soft">Thank you for writing. Suman will reply to your email address.</p>
            <button type="button" autoFocus onClick={close} className="mt-6 min-h-12 rounded-full bg-brand px-8 text-base font-semibold text-white transition-colors hover:bg-brand-600">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-3 flex flex-col gap-3 sm:mt-5 sm:gap-4">
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <label className={label}>
                Name
                <input name="name" required maxLength={100} autoComplete="name" autoFocus className={field} />
              </label>
              <label className={label}>
                Email
                <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
              </label>
            </div>
            <label className={label}>
              Phone <span className="font-normal text-muted">(optional)</span>
              <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} />
            </label>
            <label className={label}>
              Message
              <textarea name="message" required maxLength={5000} rows={3} className={`${field} resize-y`} />
            </label>
            <div className="hidden" aria-hidden="true">
              <input name="website" tabIndex={-1} autoComplete="off" />
            </div>

            <div role="alert">
              {error && (
                <p className="rounded-xl bg-cream px-4 py-3 text-[15px] text-ink">
                  {error} You can also reach Suman on{" "}
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-2">WhatsApp</a>.
                </p>
              )}
            </div>
            <button type="submit" aria-disabled={state === "sending"} className="min-h-12 rounded-full bg-brand px-8 text-base font-semibold text-white transition-colors hover:bg-brand-600 aria-disabled:opacity-70 sm:self-start">
              {state === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
