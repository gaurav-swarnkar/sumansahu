import { WORKSHOP_URL } from "../data/seo";

export type Message = {
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Hidden from people. Only programs that fill in every field write here. */
  website: string;
};

/** Sends a visitor's message to the workshop, where it shows under Messages. Throws with a text for the visitor. */
export async function sendMessage(message: Message) {
  // Plain text, so the browser needs no extra permission request first
  const answer = await fetch(`${WORKSHOP_URL}/api/message`, {
    method: "POST",
    body: JSON.stringify({ ...message, page: window.location.pathname }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (answer?.ok) return;
  const reason = answer && [422, 429].includes(answer.status) ? (await answer.json().catch(() => null))?.error : null;
  throw new Error(reason ?? "Your message could not be sent.");
}
