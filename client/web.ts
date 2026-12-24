import { Platform } from "react-native";
import { currentLook, followLook } from "./look";
import { cssOf } from "./style";
import { levelTitlebar } from "./titlebar";

// This plugin typechecks without the DOM library. Declare only what this module uses.
type StyleElement = { id: string; textContent: string | null; remove(): void };
declare const document: {
  createElement(tag: "style"): StyleElement;
  head: { appendChild(node: StyleElement): void };
};

/** Not one of its own: the Glass sidebar plugin looks for it. */
const STYLE_ID = "glass-window";

/** Puts the look on the page and keeps it there as it changes; answers what takes it away. Web only. Each connected
 * host's copy keeps a style of its own, so that one going leaves the others'. */
export function installGlass(): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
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
