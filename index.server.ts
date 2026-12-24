import type { PluginServerContext } from "@getpaseo/plugin/server";
import { convert } from "./server/convert";
import { convertPicture } from "./shared/convert";

export default function contribute(server: PluginServerContext) {
  server.handle(convertPicture, async ({ data }) => ({ data: await convert(data) }));
  return () => {};
}
