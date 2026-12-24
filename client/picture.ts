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
export type PickedFile = { readonly name: string };
type Input = { type: string; accept: string; files: ArrayLike<PickedFile> | null; onchange: (() => void) | null; click(): void };
declare const document: { createElement(tag: "input"): Input; createElement(tag: "canvas"): Canvas };
declare const createImageBitmap: (file: unknown) => Promise<Bitmap>;

/** Asks for a file; `picked` isn't called when the person cancels. */
export function pickPicture(picked: (file: PickedFile) => void): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file !== undefined) picked(file);
  };
  input.click();
}

/** The width the picture is shrunk to, which blurs it, and the one it is smoothed back up to. */
const SMALL = 16;
const LARGE = 512;

/** `file` small and blurred, as a data URL of a few KB. Rejects for what the page can't read. */
export async function blurred(file: PickedFile): Promise<string> {
  const bitmap = await createImageBitmap(file);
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
