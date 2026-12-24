import { definitions, gray, HOVER, ink, PAGE, PANE_COLOR, pageGlass, panelColor, SELECTED, sidebarGlass } from "./colors";
import type { Look, Strength } from "./look";
import * as paseo from "./paseo";

// The stylesheet, a piece for each thing the look does; `cssOf` puts together those a look needs.

/** The corners of the sidebar's rows, of tabs and small buttons, and of the panels. */
const CORNER = { row: "4px", small: "3px", panel: "10px" };
/** Between the panels, and around them. The window's own buttons move with it: `PANEL_Y` in titlebar.ts. */
const GAP = "7px";
const BORDER = "1px";

/** The sidebar's parts on glass, whatever paints it, and the tabs like them. */
const SIDEBAR_PARTS = `
${paseo.SIDEBAR} {
  /* What the sidebar's parts draw in its color (badge rims), and its rows under the pointer or selected: a tint the
     glass shows through, never a fill, which would look cut out of it. */
  --colors-surface-sidebar: ${gray(1)};
  --colors-surface-sidebar-hover: ${HOVER};
  --colors-surface-sidebar-selected: ${SELECTED};
  /* Quiet text a step stronger, as what it lies on varies. */
  --colors-foreground-muted: ${ink(88)};
  --colors-foreground-extra-muted: ${ink(66)};
}

/* The list fades out under its head by itself: Paseo's fade is painted in the plain sidebar's color. */
${paseo.LIST_FADE} {
  display: none;
}
${paseo.LIST} {
  mask-image: linear-gradient(transparent, black 16px);
}

/* So do a long name and the time under their row's buttons: Paseo covers them with the row's color, no longer solid. */
${paseo.ROW_COVER} {
  display: none;
}
${paseo.COVERED_ROW_TITLE} {
  mask-image: linear-gradient(to left, transparent 16px, black 48px);
}
${paseo.COVERED_ROW_TIME} {
  visibility: hidden;
}

/* The selected workspace's name as strong as one under the pointer. */
${paseo.SELECTED_ROW_TITLE} {
  color: var(--colors-foreground) !important;
  opacity: 1 !important;
}

/* Paseo rounds rows by 8px, tabs and small buttons by 6px. */
${paseo.SIDEBAR} button {
  border-radius: ${CORNER.row} !important;
}
${paseo.SMALL_BUTTONS},
${paseo.TABS} {
  border-radius: ${CORNER.small} !important;
}

/* The main pane's tabs in the colors of the right pane's, and what a long title fades into before the tab's close
   button, which is beside the tab's own button. */
${paseo.TABS} {
  --colors-surface-selected: var(--colors-surface-sidebar-selected);
  --colors-surface-hover: var(--colors-surface-sidebar-hover);
}
${paseo.TABS} + div stop {
  stop-color: var(--colors-surface-sidebar-hover);
}
${paseo.TABS}[aria-selected="true"] + div stop {
  stop-color: var(--colors-surface-sidebar-selected);
}
`;

/** Glass on the sidebar itself. */
const glassSidebar = (strength: Strength) => `
${paseo.SIDEBAR} {${sidebarGlass(strength)}
  /* Under the edge's line too, which would else show the picture's other side. */
  background-origin: border-box !important;
}
`;

/** `glass` behind the whole window, and what Paseo paints over it clear. Menus and dialogs are drawn in #overlay-root,
 * so they stay solid; so do code, diffs and the terminal, whose color is written on them. */
const glassWindow = (glass: string) => `
#root {${glass}
  --colors-surface0: transparent;
  --colors-surface-workspace: transparent;
}
${paseo.SCREEN},
${paseo.SCREEN_PAGE},
${paseo.PANE_FILES} {
  background-color: transparent !important;
}
${paseo.PANE} {
  --colors-surface-sidebar: transparent;
}
/* The words on filled buttons are in the page's color. */
#root button {
  --colors-surface0: ${PAGE};
}
`;

/** Edge to edge the right pane is told from the page by a tint of its own color. */
const TINTED_PANE = `
${paseo.PANE} {
  background-color: color-mix(in srgb, ${PANE_COLOR} 55%, transparent) !important;
}
`;

/** The page and the right pane as panels in `color`, set into the glass behind the window, which is the sidebar's too. */
const panels = (color: string) => `
:is(${paseo.MAIN}, ${paseo.PANE}) {
  margin: ${GAP} ${GAP} ${GAP} 0 !important;
  border: ${BORDER} solid color-mix(in srgb, var(--colors-foreground) 14%, transparent) !important;
  border-radius: ${CORNER.panel} !important;
  overflow: hidden !important;
  background-color: ${color} !important;
}
/* With the sidebar closed nothing else keeps the panel off the window's edge. */
${paseo.MAIN_ALONE} {
  margin-inline-start: ${GAP} !important;
}
/* A line of its own beside the panel's: shown only while it is used. */
${paseo.PANE_HANDLE_AT_REST} {
  background-color: transparent !important;
}
/* Into the panel under it. */
${paseo.FLOATING_PANE_TOGGLE} {
  transform: translate(calc(-${BORDER} - ${GAP}), calc(${BORDER} + ${GAP}));
}

/* The sidebar clear, also of what the Glass sidebar plugin paints on it, and its head level with the panel's. */
${paseo.SIDEBAR} {
  background-color: transparent !important;
  background-image: none !important;
  border-color: transparent !important;
  padding-block-start: calc(${BORDER} + ${GAP}) !important;
}
${paseo.TITLEBAR_MENU} {
  translate: 0 ${GAP};
}
`;

/** The stylesheet of `look`, which has a picture. */
export function cssOf(look: Look): string {
  const everywhere = look.scope === "window";
  const pieces =
    look.shape === "inset"
      ? [glassWindow(sidebarGlass(look.sidebar)), panels(panelColor(everywhere ? look.body : "solid"))]
      : [everywhere ? glassWindow(pageGlass(look.body)) + TINTED_PANE : "", glassSidebar(look.sidebar)];
  return [`:root {${definitions(look.picture)}\n}\n`, SIDEBAR_PARTS, ...pieces].join("");
}
