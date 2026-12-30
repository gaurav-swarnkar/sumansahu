/**
 * Backgrounds per project, painted like the Midnight Blush watercolour: deep
 * indigo at the top-left where the white text sits, washing into twilight and
 * blush red towards the edges for the graphics.
 */
export const projectBackgrounds: Record<string, string> = {
  "study-planner": [
    "radial-gradient(70% 60% at 100% 100%, rgba(201,96,92,0.75) 0%, transparent 68%)",
    "linear-gradient(155deg, #040d2d 0%, #1a1b45 48%, #6a3552 100%)",
  ].join(", "),
  "truck-fill": [
    "radial-gradient(85% 45% at 50% 100%, rgba(135,74,87,0.7) 0%, transparent 72%)",
    "linear-gradient(170deg, #030a24 0%, #0f1a42 55%, #41304f 100%)",
  ].join(", "),
  "recipe-stock": [
    "radial-gradient(75% 65% at 100% 100%, rgba(77,87,140,0.85) 0%, transparent 70%)",
    "linear-gradient(160deg, #040d2d 0%, #18234f 50%, #303a6b 100%)",
  ].join(", "),
  "brand-experience": [
    "radial-gradient(80% 65% at 100% 100%, rgba(214,95,92,0.8) 0%, transparent 70%)",
    "linear-gradient(160deg, #1b1237 0%, #5c2c42 55%, #9a4650 100%)",
  ].join(", "),
  "design-systems": [
    "radial-gradient(70% 60% at 0% 100%, rgba(135,74,87,0.8) 0%, transparent 68%)",
    "linear-gradient(150deg, #040d2d 0%, #232752 50%, #41508a 100%)",
  ].join(", "),
};
