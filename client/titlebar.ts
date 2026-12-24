import { Platform } from "react-native";

// This plugin typechecks without the DOM library. Declare only what this module uses.
type Root = { getAttribute(name: string): string | null; setAttribute(name: string, value: string): void; removeAttribute(name: string): void };
declare const document: { documentElement: Root };
declare const getComputedStyle: (element: Root) => { getPropertyValue(name: string): string };
/** The desktop app's own bridge, which Paseo moves the window's buttons with. Not a plugin API: checked at each use. */
type Desktop = {
  windowChromeMode?: string;
  window?: { getCurrentWindow?: () => { updateChrome?: (update: { trafficLightOffsetY: number }) => Promise<unknown> } };
};

/** Where Paseo puts the red, yellow and green buttons (0.22.2), and the panel's head: 8px lower. */
const PASEO_Y = -4;
const PANEL_Y = PASEO_Y + 8;
/** On the page while the buttons are low, whichever of the glass plugins moved them. */
const MARK = "data-glass-titlebar";
const EVERY_MS = 500;

function move(trafficLightOffsetY: number): void {
  const desktop = (globalThis as { paseoDesktop?: Desktop }).paseoDesktop;
  if (desktop?.windowChromeMode !== "native-mac") return;
  try {
    void desktop.window?.getCurrentWindow?.().updateChrome?.({ trafficLightOffsetY })?.catch(() => {});
  } catch {
    // A Paseo without it keeps its buttons where they are.
  }
}

/**
 * Keeps the Mac window's buttons level with the panel's head while `wanted`; answers what puts them back. Paseo puts
 * them back itself at each change of the theme's background, so they are moved again after one.
 */
export function levelTitlebar(wanted: () => boolean): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  const root = document.documentElement;
  let mine = false;
  let background = "";
  let again = false;
  const raise = () => {
    mine = false;
    root.removeAttribute(MARK);
    move(PASEO_Y);
  };
  const look = () => {
    if (!wanted()) {
      if (mine) raise();
      return;
    }
    const now = getComputedStyle(root).getPropertyValue("--colors-surface0");
    const changed = now !== background;
    // Once more after a change, as Paseo's own may come after this one.
    if (changed || again || root.getAttribute(MARK) === null) {
      root.setAttribute(MARK, "low");
      move(PANEL_Y);
    }
    mine = true;
    background = now;
    again = changed;
  };
  look();
  const timer = setInterval(look, EVERY_MS);
  return () => {
    clearInterval(timer);
    if (mine) raise();
  };
}
