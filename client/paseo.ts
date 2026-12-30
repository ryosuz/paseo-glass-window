// Where the parts of Paseo's page are (0.22.2 and 0.23.0): every selector the look relies on. After a Paseo update that breaks
// the look, this is the file to check.

const id = (name: string) => `[data-testid="${name}"]`;
const idFrom = (start: string) => `[data-testid^="${start}"]`;
/** A wrapper without a box of its own (`display: contents`). */
const WRAPPER = 'div[style*="contents"]';

// The left sidebar

export const SIDEBAR_HANDLE = id("left-sidebar-resize-handle");
/** In 0.22 the sidebar holds the handle. In 0.23 the dock holds both, with a divider between them. */
const DOCK = `:is(div:has(> ${SIDEBAR_HANDLE}):not([style*="contents"]), div:has(> ${WRAPPER} > ${SIDEBAR_HANDLE}))`;
const DIVIDER = id("dock-divider-right");
/** Under #root so these rules win over the Glass sidebar plugin's where both are on. */
export const SIDEBAR = `:is(${[
  `#root ${DOCK}:not(:has(> ${DIVIDER}))`,
  `#root ${DOCK} > div:has(+ ${DIVIDER})`,
  `#root ${id("settings-sidebar")}`,
].join(", ")})`;
/** The desktop app's button for the sidebar, over the sidebar's head and beside the window's own buttons. */
export const TITLEBAR_MENU = `#root ${id("wide-shell")} ${WRAPPER} > div:has(> ${id("menu-button")})`;
export const LIST = `${SIDEBAR} ${id("sidebar-project-workspace-list-scroll")}`;
/** Paseo's fade at the top of the list. */
export const LIST_FADE = `${SIDEBAR} ${id("sidebar-top-scrim")}`;

const ROW = `${SIDEBAR} ${idFrom("sidebar-workspace-row-")}`;
const ROW_TITLE = idFrom("sidebar-workspace-title-");
/** What Paseo covers a row's end with, under its buttons, while they show. */
const COVER = id("sidebar-workspace-trailing-scrim");
export const ROW_COVER = `${SIDEBAR} ${COVER}`;
export const SELECTED_ROW_TITLE = `${ROW}[aria-selected="true"] ${ROW_TITLE}`;
export const COVERED_ROW_TITLE = `${ROW}:has(${COVER}) ${ROW_TITLE}`;
export const COVERED_ROW_TIME = `${ROW}:has(${COVER}) ${id("sidebar-workspace-timestamp")}`;

// The page

/** The navigator's own box around each screen, in the gray it has while no theme is given to it. */
export const SCREEN = '#root div[style^="background-color: rgb(242, 242, 242)"]';
/** The box in it that is in the page's color. */
export const SCREEN_PAGE = `${SCREEN} > div > div[style^="background-color"]`;
/** Before a selector: only in a dark theme, which the page's root names in its class ("dark", "darkZinc", "pluginDark"). */
export const IN_DARK = ':root[class*="dark" i]';
/** The tabs of the main and the right pane, and the button that adds one. */
export const TABS = `#root button:is(${idFrom("workspace-tab-")}, ${id("workspace-new-tab-button")})`;

const WORKSPACE = idFrom("workspace-deck-entry-");
const HEAD_MENU = id("workspace-header-menu-trigger");
const PANE_TOGGLE = id("workspace-explorer-toggle");
const SETTINGS_PAGE = id("settings-detail-pane");
/** A workspace's middle column: it holds the head, and the right pane follows it. */
const COLUMN = `#root ${WORKSPACE} div:has(:is(${HEAD_MENU}, ${PANE_TOGGLE})):has(+ ${WRAPPER})`;
/** The main part of each screen: a workspace's middle column, the settings' page, any other screen whole. */
export const MAIN = `:is(${[
  COLUMN,
  `#root ${SETTINGS_PAGE}`,
  `${SCREEN_PAGE}:not(:has(${WORKSPACE}, ${id("settings-sidebar")}))`,
].join(", ")})`;
/** The same while the sidebar is closed. The settings keep their list, so their page isn't meant. */
export const MAIN_ALONE = `#root:not(:has(${SIDEBAR_HANDLE})) ${MAIN}:not(${SETTINGS_PAGE})`;

/** The right pane, its files, and the line it is resized with while that isn't used. */
export const PANE = `#root ${id("workspace-explorer-sidebar")}`;
export const PANE_FILES = `#root ${id("file-explorer-panel")}`;
export const PANE_HANDLE_AT_REST = `#root ${id("workspace-explorer-sidebar-resize-handle")}:not(:hover, :active)`;
/** The right pane's button in the desktop app, which lies over the row of column and pane, in neither. */
export const FLOATING_PANE_TOGGLE = `#root ${WORKSPACE} div:has(> ${PANE_TOGGLE}):has(+ div ${HEAD_MENU})`;
