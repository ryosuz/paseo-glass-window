import { Platform } from "react-native";
import { currentLook, followLook } from "./look";
import { cssOf } from "./style";
import { levelTitlebar } from "./titlebar";

// This plugin typechecks without the DOM library. Declare only what this module uses.
type StyleElement = { id: string; textContent: string | null; remove(): void };
declare const document: {
  createElement(tag: "style"): StyleElement;
  getElementById(id: string): StyleElement | null;
  head: { appendChild(node: StyleElement): void };
};

const STYLE_ID = "glass-window";

/** Puts the look on the page and keeps it there as it changes; answers what takes it away. Web only. */
export function installGlass(): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  // Another connected host's copy, or one a reload left.
  document.getElementById(STYLE_ID)?.remove();
  const style = document.createElement("style");
  style.id = STYLE_ID;
  document.head.appendChild(style);

  const update = () => {
    const look = currentLook();
    // Without a picture the page is left as it is.
    style.textContent = look.picture === "" ? "" : cssOf(look);
  };
  update();
  const unfollow = followLook(update);
  const unlevel = levelTitlebar(() => {
    const { picture, shape } = currentLook();
    return picture !== "" && shape === "inset";
  });
  return () => {
    unfollow();
    unlevel();
    style.remove();
  };
}
