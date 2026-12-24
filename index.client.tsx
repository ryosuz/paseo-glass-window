import type { PluginClientContext } from "@getpaseo/plugin/client";
import { messages } from "./client/messages";
import { LookSettings } from "./client/settings";
import { installGlass } from "./client/web";

export default function contribute(client: PluginClientContext) {
  client.addSettingsScreen({ id: "look", title: messages.message("title"), icon: "Image", Component: LookSettings });
  return installGlass();
}
