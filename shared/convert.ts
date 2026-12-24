import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

/** The largest file sent to be converted. */
export const MAX_BYTES = 40 * 1024 * 1024;

/** A picture the page can't read (HEIC) as a small JPEG, both base64. */
export const convertPicture = defineRpc({
  name: "picture.convert",
  input: z.object({ data: z.string().max(Math.ceil(MAX_BYTES / 3) * 4) }),
  output: z.object({ data: z.string() }),
});
