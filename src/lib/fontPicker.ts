/** Preview only (VITE_FONT_PICKER=1): a small switch to compare fonts on every page. Not part of the live build. */
type Font = { name: string; note: string; css?: string; body: string; heading?: string };

const google = (family: string) => `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
const fontshare = (family: string) => `https://api.fontshare.com/v2/css?f[]=${family}@1&display=swap`;

const fonts: Font[] = [
  { name: "Cabinet Grotesk", note: "now", body: "Cabinet Grotesk" },
  { name: "Satoshi", note: "1", css: fontshare("satoshi"), body: "Satoshi" },
  { name: "General Sans", note: "2", css: fontshare("general-sans"), body: "General Sans" },
  { name: "Switzer", note: "3", css: fontshare("switzer"), body: "Switzer" },
  { name: "Instrument Sans", note: "4", css: google("Instrument+Sans:wght@400..700"), body: "Instrument Sans" },
  { name: "Manrope", note: "5", css: google("Manrope:wght@200..800"), body: "Manrope" },
  {
    name: "Newsreader + Switzer",
    note: "6",
    css: google("Newsreader:opsz,wght@6..72,200..800"),
    body: "Switzer",
    heading: "Newsreader",
  },
];

const KEY = "font-choice";

export default function startFontPicker() {
  const asked = new URLSearchParams(location.search).get("font");
  let index = Number(asked ?? sessionStorage.getItem(KEY) ?? 0);
  if (!fonts[index]) index = 0;

  for (const { css } of fonts) {
    if (!css) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = css;
    document.head.append(link);
  }
  const style = document.createElement("style");
  document.head.append(style);

  const bar = document.createElement("div");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Compare fonts");
  bar.style.cssText =
    `position:fixed;left:50%;bottom:${innerWidth < 1024 ? 84 : 12}px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;background:#2b2b30;color:#fff;border-radius:999px;font:500 13px/1 system-ui,sans-serif;box-shadow:0 6px 20px #0003`;
  const label = document.createElement("span");
  label.style.cssText = "min-width:172px;text-align:center;white-space:nowrap";
  label.setAttribute("aria-live", "polite");
  const button = (text: string, name: string, step: number) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.setAttribute("aria-label", name);
    b.style.cssText = "width:44px;height:44px;font-size:20px;cursor:pointer";
    b.onclick = () => show((index + step + fonts.length) % fonts.length);
    return b;
  };
  bar.append(button("‹", "Previous font", -1), label, button("›", "Next font", 1));
  document.body.append(bar);

  function show(next: number) {
    index = next;
    sessionStorage.setItem(KEY, String(index));
    const { name, note, body, heading } = fonts[index];
    label.textContent = note === "now" ? `${name} (now)` : `${note}. ${name}`;
    const family = `"${body}", ui-sans-serif, system-ui, sans-serif`;
    // Cabinet Grotesk uses heavier steps than usual; the others take the normal ones
    style.textContent =
      index === 0
        ? ""
        : `:root, .deck-site { --font-sans: ${family}; --font-lt-display: ${heading ? `"${heading}", serif` : family}; --font-lt-text: ${family};
            --font-weight-medium: 500; --font-weight-semibold: 600; --font-weight-bold: 700;
            --deck-title: 600; --deck-text: 400; --deck-label: 500; }
           html, :host { font-family: ${family}; }
           svg text { font-family: ${family}; }
           ${heading ? `h1, h2 { font-family: "${heading}", serif; }` : ""}`;
  }
  show(index);
}
