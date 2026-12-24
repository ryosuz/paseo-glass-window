import { defineTranslations } from "@getpaseo/plugin/client";
import en from "./locales/en.json";
import ja from "./locales/ja.json";

/** Every text of the plugin in Japanese; the type keeps the two files alike. */
const japanese: typeof en = ja;

/** The plugin's texts, shown in the app's language: English for any but Japanese. */
export const messages = defineTranslations({ resources: { en, ja: japanese } });
