import { Platform } from "react-native";

export type Strength = "soft" | "medium" | "strong";
export type Look = {
  /** What is glass: the whole window, or the left sidebar alone. */
  readonly scope: "window" | "sidebar";
  /** The page as a panel set into the sidebar's glass, or edge to edge. */
  readonly shape: "inset" | "full";
  /** How strong the picture's colors are in the page (where that is glass), and in the sidebar. */
  readonly body: Strength;
  readonly sidebar: Strength;
  /** The person's own, small and blurred, as a data URL; "" for none, and then no glass. */
  readonly picture: string;
};
/** What is chosen from a list. */
export type Choice = Exclude<keyof Look, "picture">;

/** The look before anything is changed. */
export const FIRST: Look = { scope: "window", shape: "inset", body: "soft", sidebar: "medium", picture: "" };

const STRENGTHS = ["soft", "medium", "strong"] as const;
const CHOICES: { readonly [Key in Choice]: readonly Look[Key][] } = {
  scope: ["window", "sidebar"],
  shape: ["inset", "full"],
  body: STRENGTHS,
  sidebar: STRENGTHS,
};
/** What `blurred` makes, and nothing else, ever goes into the page's styles. */
const PICTURE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

const KEY = "glass-window:look";
/** Told on the page, as each connected host's copy of the plugin holds a look of its own. */
const CHANGED = "glass-window:changed";
declare const document: {
  dispatchEvent(event: Event): boolean;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
};
declare const localStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void };

/** The look kept on this device; what is missing or unknown in it is as at first. */
function read(): Look {
  if (Platform.OS !== "web") return FIRST;
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Record<keyof Look, unknown>>;
    const chosen = <Key extends Choice>(key: Key): Look[Key] => {
      const values: readonly Look[Key][] = CHOICES[key];
      return values.find((value) => value === kept[key]) ?? FIRST[key];
    };
    return {
      scope: chosen("scope"),
      shape: chosen("shape"),
      body: chosen("body"),
      sidebar: chosen("sidebar"),
      picture: typeof kept.picture === "string" && PICTURE.test(kept.picture) ? kept.picture : FIRST.picture,
    };
  } catch {
    return FIRST;
  }
}

let look = read();
const listeners = new Set<() => void>();

/** The look on this device, which the page and the settings follow. */
export const currentLook = (): Look => look;

export function changeLook(change: Partial<Look>): void {
  if (Platform.OS === "web") {
    // From what is kept, not from this copy's: another window may have changed it since, and its picture would be lost.
    look = { ...read(), ...change };
    localStorage.setItem(KEY, JSON.stringify(look));
    document.dispatchEvent(new Event(CHANGED));
    return;
  }
  look = { ...look, ...change };
  for (const listener of listeners) listener();
}

export function followLook(listener: () => void): () => void {
  if (Platform.OS === "web") {
    const reread = () => {
      look = read();
      listener();
    };
    document.addEventListener(CHANGED, reread);
    return () => document.removeEventListener(CHANGED, reread);
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}
