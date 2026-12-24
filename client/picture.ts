import { MAX_BYTES } from "../shared/convert";

// Choosing a picture. Only a small blurred copy of it is kept, on this device. Web only.

type Bitmap = { readonly width: number; readonly height: number; close(): void };
type Canvas = {
  width: number;
  height: number;
  getContext(kind: "2d"): {
    imageSmoothingQuality: string;
    drawImage(from: unknown, x: number, y: number, width: number, height: number): void;
  } | null;
  toDataURL(type: string, quality: number): string;
};
export type PickedFile = { readonly name: string; readonly size: number };
type Input = { type: string; accept: string; files: ArrayLike<PickedFile> | null; onchange: (() => void) | null; click(): void };
type Reader = { result: unknown; onload: (() => void) | null; onerror: (() => void) | null; readAsDataURL(file: unknown): void };
declare const document: { createElement(tag: "input"): Input; createElement(tag: "canvas"): Canvas };
declare const createImageBitmap: (file: unknown) => Promise<Bitmap>;
declare const FileReader: new () => Reader;
declare const fetch: (url: string) => Promise<{ blob(): Promise<unknown> }>;

/** Asks for a file; `picked` isn't called when the person cancels. */
export function pickPicture(picked: (file: PickedFile) => void): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*,.heic,.heif";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file !== undefined) picked(file);
  };
  input.click();
}

/** `file` as base64. */
function base64Of(file: PickedFile): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^[^,]*,/, ""));
    reader.onerror = () => reject(new Error("unreadable file"));
    reader.readAsDataURL(file);
  });
}

/** The width the picture is shrunk to, which blurs it, and the one it is smoothed back up to. */
const SMALL = 16;
const LARGE = 512;

/** `file` (or a data URL) small and blurred, as a data URL of a few KB. Rejects for what the page can't read. */
async function blurred(file: PickedFile | string): Promise<string> {
  const bitmap = await createImageBitmap(typeof file === "string" ? await (await fetch(file)).blob() : file);
  const ratio = bitmap.height / bitmap.width;
  const up: number[] = [];
  for (let width = SMALL; width <= LARGE; width *= 2) up.push(width);
  let from: unknown = bitmap;
  let url = "";
  // Halved, then doubled, a step at a time: one big step would leave blocks.
  for (const width of [...up.slice(1).reverse(), ...up]) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.max(1, Math.round(width * ratio));
    const context = canvas.getContext("2d");
    if (context === null) throw new Error("no canvas");
    context.imageSmoothingQuality = "high";
    context.drawImage(from, 0, 0, canvas.width, canvas.height);
    from = canvas;
    if (width === LARGE) url = canvas.toDataURL("image/jpeg", 0.8);
  }
  bitmap.close();
  return url;
}

/** A picture too large to be converted. */
export class TooLarge extends Error {}

/** `file` as the look keeps it. One the page can't read (HEIC) goes through `convert`, base64 to a base64 JPEG. */
export async function loadPicture(file: PickedFile, convert: (data: string) => Promise<string>): Promise<string> {
  try {
    return await blurred(file);
  } catch {
    if (file.size > MAX_BYTES) throw new TooLarge();
    return blurred(`data:image/jpeg;base64,${await convert(await base64Of(file))}`);
  }
}
