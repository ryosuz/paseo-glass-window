import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/** `data` (base64) as a JPEG at most 512 wide or high, made by macOS's own `sips`; its files are removed at once. */
export async function convert(data: string): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "glass-window-"));
  try {
    const from = join(folder, "from.heic");
    const to = join(folder, "to.jpg");
    await writeFile(from, Buffer.from(data, "base64"));
    await run("/usr/bin/sips", ["-s", "format", "jpeg", "-Z", "512", from, "--out", to], { timeout: 20_000 });
    return (await readFile(to)).toString("base64");
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
