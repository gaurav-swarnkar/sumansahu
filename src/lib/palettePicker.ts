/** Preview only (VITE_PALETTE_PICKER=1): a small switch to compare colour palettes on the home page. Not part of the live build. */
type Palette = { name: string; vars?: Record<string, string> };

const palette = (
  name: string,
  c: {
    brand: string; deep: string; ink: string; soft: string; muted: string; link: string; title: string; strong: string;
    page: string; cream: string; canvas: string; line: string;
    accent: string; note: string; blouse: string; dark: string;
  },
): Palette => ({
  name,
  vars: {
    "--color-brand": c.brand, "--color-brand-600": c.deep, "--color-brand-700": c.deep, "--color-brand-800": c.ink, "--color-brand-900": c.ink,
    "--color-rose": c.link, "--color-ink": c.ink, "--color-ink-soft": c.soft, "--color-muted": c.muted,
    "--color-title": c.title, "--color-title-strong": c.strong,
    "--color-page": c.page, "--color-cream": c.cream, "--color-canvas": c.canvas, "--color-taupe-light": c.line,
    "--scene-accent": c.accent, "--scene-note": c.note, "--scene-blouse": c.blouse, "--scene-dark": c.dark,
  },
});

const palettes: Palette[] = [
  { name: "Now: red" },
  palette("1. Navy Mirage", {
    brand: "#35577d", deep: "#141e30", ink: "#141e30", soft: "#3a475c", muted: "#5b6779", link: "#35577d", title: "#35577d", strong: "#141e30",
    page: "#f4f7fb", cream: "#e4ecf5", canvas: "#edf2f8", line: "#b9c9db",
    accent: "#4a78ab", note: "#8fb3dc", blouse: "#bccfe6", dark: "#22324c",
  }),
  palette("2. Copper & Cream", {
    brand: "#4a1f13", deep: "#35150c", ink: "#4a1f13", soft: "#6b4436", muted: "#7f6257", link: "#a55e14", title: "#a55e14", strong: "#4a1f13",
    page: "#fff9f3", cream: "#f9eadb", canvas: "#fcf1e6", line: "#e3c7aa",
    accent: "#a55e14", note: "#e08f4a", blouse: "#f0dcc6", dark: "#4a1f13",
  }),
  palette("3. Walnut Noir", {
    brand: "#5e4b43", deep: "#2e1f1b", ink: "#2e1f1b", soft: "#5e4b43", muted: "#77655d", link: "#5e4b43", title: "#86695d", strong: "#2e1f1b",
    page: "#faf6f3", cream: "#efe6e0", canvas: "#f5eeea", line: "#d2c2b9",
    accent: "#8a6656", note: "#c8a896", blouse: "#d9c8be", dark: "#3b2a25",
  }),
  palette("4. Obsidian Plum", {
    brand: "#4e2a4f", deep: "#2d1e2f", ink: "#2d1e2f", soft: "#574259", muted: "#715f73", link: "#4e2a4f", title: "#84518a", strong: "#2d1e2f",
    page: "#faf6fb", cream: "#f0e5f1", canvas: "#f5edf6", line: "#d3bdd5",
    accent: "#84518a", note: "#c495ca", blouse: "#d8c0dc", dark: "#3a2440",
  }),
  palette("5. Pony Plans", {
    brand: "#007a9e", deep: "#00617e", ink: "#0c3644", soft: "#35545f", muted: "#54707a", link: "#007a9e", title: "#0081a7", strong: "#0c3644",
    page: "#fff8f1", cream: "#feead7", canvas: "#fef1e4", line: "#f6c9a3",
    accent: "#f07167", note: "#f07167", blouse: "#8fd3d6", dark: "#12495c",
  }),
];

const KEY = "palette-choice";

export default function startPalettePicker() {
  const asked = new URLSearchParams(location.search).get("palette");
  let index = Number(asked ?? sessionStorage.getItem(KEY) ?? 1);
  if (!palettes[index]) index = 1;

  const style = document.createElement("style");
  document.head.append(style);

  const bar = document.createElement("div");
  bar.className = "palette-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Compare colours");
  const label = document.createElement("span");
  label.setAttribute("aria-live", "polite");
  const button = (text: string, name: string, step: number) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.setAttribute("aria-label", name);
    b.onclick = () => show((index + step + palettes.length) % palettes.length);
    return b;
  };
  bar.append(button("‹", "Previous palette", -1), label, button("›", "Next palette", 1));
  document.body.append(bar);

  function show(next: number) {
    index = next;
    sessionStorage.setItem(KEY, String(index));
    const { name, vars } = palettes[index];
    label.textContent = name;
    const colours = Object.entries(vars ?? {}).map(([key, value]) => `${key}:${value};`).join("");
    // Only the home page is recoloured; the other pages follow once a palette is chosen
    style.textContent = `
      html:has([data-fit-screen]) { ${colours} }
      .palette-bar { position:fixed; left:50%; bottom:80px; transform:translateX(-50%); z-index:30; display:none; align-items:center;
        background:#1f1f23; color:#fff; border-radius:999px; font:500 14px/1 system-ui,sans-serif; box-shadow:0 6px 20px #0003; }
      html:has([data-fit-screen]) .palette-bar { display:flex; }
      .palette-bar span { min-width:150px; text-align:center; white-space:nowrap; }
      .palette-bar button { width:44px; height:44px; font-size:20px; cursor:pointer; }
      @media (min-width:1024px) { .palette-bar { bottom:20px; } }`;
    window.dispatchEvent(new Event("palette-change"));
  }
  show(index);
}
