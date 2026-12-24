import type { Strength } from "./look";

// The glass's colors, all made from the theme's page color in CSS, so that they follow the theme by themselves.

/** A number for light themes and one for dark ones. */
type Pair = readonly [light: number, dark: number];
/** A color at an opacity. */
type Color = (alpha: string | number) => string;

/** The theme's page color. Kept on the root under a name of its own, as Paseo's is made clear where the page is glass. */
export const PAGE = "var(--glass-window-page)";
/** The theme's color of the right pane, kept likewise. */
export const PANE_COLOR = "var(--glass-window-pane)";
const PICTURE = "var(--glass-window-picture)";

/** What the root has to define for all of these. */
export const definitions = (picture: string) => `
  --glass-window-picture: url("${picture}");
  --glass-window-page: var(--colors-surface-workspace, var(--colors-surface0));
  --glass-window-pane: var(--colors-surface-sidebar);`;

/** Inside `oklch(from ${PAGE} ...)`, where `l` is the page's lightness: 1 in a light theme, 0 in a dark one. */
const LIGHT = "clamp(0, (l - 0.5) * 1000, 1)";
const by = ([light, dark]: Pair) => `calc(${dark} * (1 - ${LIGHT}) + ${light} * ${LIGHT})`;

/** The sidebar's gray: a little darker than a light page, lighter than a dark one with a trace of its hue. */
export const gray: Color = (alpha) =>
  `oklch(from ${PAGE} calc(l + ${by([-0.055, 0.066])}) calc(c * ${by([0, 0.2])}) h / ${alpha})`;

/** White laid thinly on the glass. */
const sheen = (amount: Pair) => `oklch(from ${PAGE} 1 0 h / ${by(amount)})`;
export const HOVER = sheen([0.35, 0.06]);
export const SELECTED = sheen([0.62, 0.12]);

/** `percent` of the text's color, the rest the page's. */
export const ink = (percent: number) => `color-mix(in oklab, var(--colors-foreground) ${percent}%, ${PAGE})`;

/** The picture under a veil of `color`, `cover` thick: of the picture only its colors show, at the veil's lightness. One
 * picture spans the window, wherever the glass is. Important, as Paseo writes its colors on the elements. */
const frosted = (color: Color, cover: Pair) => {
  const veil = color(by(cover));
  return `
  background-color: ${color(1)} !important;
  background-image: linear-gradient(${veil}, ${veil}), ${PICTURE} !important;
  background-blend-mode: normal, color !important;
  background-position: left top !important;
  background-repeat: no-repeat !important;
  background-size: 100vw 100vh !important;`;
};

const SIDEBAR_COVER: Record<Strength, Pair> = {
  soft: [0.78, 0.85],
  medium: [0.6, 0.75],
  strong: [0.4, 0.58],
};
export const sidebarGlass = (strength: Strength) => frosted(gray, SIDEBAR_COVER[strength]);

/** The page's own color, `shift` lighter: darker in a light theme, as near white no color shows. */
const PAGE_GLASS: Record<Strength, { readonly shift: Pair; readonly cover: Pair }> = {
  soft: { shift: [-0.016, 0.02], cover: [0.62, 0.8] },
  medium: { shift: [-0.021, 0.025], cover: [0.48, 0.72] },
  strong: { shift: [-0.026, 0.03], cover: [0.34, 0.64] },
};
export const pageGlass = (strength: Strength) => {
  const { shift, cover } = PAGE_GLASS[strength];
  return frosted((alpha) => `oklch(from ${PAGE} calc(l + ${by(shift)}) c h / ${alpha})`, cover);
};

/** How much of the page's color a panel lays on the sidebar's glass behind it. */
const PANEL_COVER: Record<Strength, number> = { soft: 0.72, medium: 0.58, strong: 0.44 };
export const panelColor = (strength: Strength | "solid") =>
  `oklch(from ${PAGE} l c h / ${strength === "solid" ? 1 : PANEL_COVER[strength]})`;
