import { useRpc, useTranslation, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { SettingsAction, SettingsCard, SettingsRow, SettingsSection, SettingsSelect } from "@getpaseo/plugin/client/ui";
import { useState, useSyncExternalStore } from "react";
import { Image, Platform } from "react-native";
import { convertPicture } from "../shared/convert";
import { changeLook, currentLook, FIRST, followLook, type Choice, type Look } from "./look";
import { messages } from "./messages";
import { loadPicture, pickPicture, TooLarge, type PickedFile } from "./picture";

/** A text's name in `messages`. */
type Text = Parameters<typeof messages.message>[0];
type Options<Value> = readonly { readonly label: Text; readonly value: Value }[];
const STRENGTHS: Options<Look["body"]> = [
  { label: "strength.soft", value: "soft" },
  { label: "strength.medium", value: "medium" },
  { label: "strength.strong", value: "strong" },
];
const OPTIONS: { readonly [Key in Choice]: Options<Look[Key]> } = {
  scope: [
    { label: "scope.window", value: "window" },
    { label: "scope.sidebar", value: "sidebar" },
  ],
  shape: [
    { label: "shape.inset", value: "inset" },
    { label: "shape.full", value: "full" },
  ],
  body: STRENGTHS,
  sidebar: STRENGTHS,
};

const useLook = () => useSyncExternalStore(followLook, currentLook, currentLook);
const isFirst = (look: Look) => (Object.keys(FIRST) as (keyof Look)[]).every((key) => look[key] === FIRST[key]);

/** The settings: each change shows at once and is kept on this device. */
export function LookSettings(_props: PluginSurfaceProps) {
  return Platform.OS === "web" ? <WebSettings /> : <Unavailable />;
}

function Unavailable() {
  const { t } = useTranslation(messages);
  return (
    <SettingsSection title={t("glass.title")}>
      <SettingsCard>
        <SettingsRow label={t("unavailable.label")} hint={t("unavailable.hint")} />
      </SettingsCard>
    </SettingsSection>
  );
}

function WebSettings() {
  const { t } = useTranslation(messages);
  const look = useLook();
  const { busy, error, choose, clearError } = usePictureChooser();
  const none = look.picture === "";

  return (
    <>
      <SettingsSection title={t("glass.title")}>
        <SettingsCard>
          <LookSelect of="scope" hint={none ? "glass.pictureFirst" : "scope.hint"} />
          <LookSelect of="shape" hint="shape.hint" />
          {look.scope === "window" ? <LookSelect of="body" /> : null}
          <LookSelect of="sidebar" />
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title={t("wallpaper.title")}>
        <SettingsCard>
          <SettingsAction
            label={t("choose.label")}
            hint={t("choose.hint")}
            error={error && t(error)}
            actionLabel={busy ? t("choose.busy") : t("choose.action")}
            disabled={busy}
            onPress={choose}
          />
          {none ? (
            <SettingsRow label={t("current.label")} hint={t("current.none")} />
          ) : (
            <SettingsRow label={t("current.label")} hint={t("current.chosen")}>
              <Image source={{ uri: look.picture }} style={{ width: 120, height: 75, borderRadius: 4 }} />
            </SettingsRow>
          )}
          {none ? null : (
            <SettingsAction
              label={t("remove.label")}
              actionLabel={t("remove.action")}
              onPress={() => changeLook({ picture: "" })}
            />
          )}
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title={t("reset.title")}>
        <SettingsCard>
          <SettingsAction
            label={t("reset.label")}
            hint={t("reset.hint")}
            actionLabel={t("reset.action")}
            disabled={busy || isFirst(look)}
            onPress={() => {
              clearError();
              changeLook(FIRST);
            }}
          />
        </SettingsCard>
      </SettingsSection>
    </>
  );
}

/** One choice of the look. Without a picture there is no glass to set. */
function LookSelect({ of, hint }: { readonly of: Choice; readonly hint?: Text }) {
  const { t } = useTranslation(messages);
  const look = useLook();
  return (
    <SettingsSelect
      label={t(`${of}.label`)}
      hint={hint && t(hint)}
      disabled={look.picture === ""}
      value={look[of]}
      options={OPTIONS[of].map(({ label, value }) => ({ label: t(label), value }))}
      onValueChange={(value) => changeLook({ [of]: value })}
    />
  );
}

/** Asks for a picture and puts it in the look; `error` is why the last one couldn't be. */
function usePictureChooser() {
  const convert = useRpc(convertPicture);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Text>();
  const clearError = () => setError(undefined);

  const take = async (file: PickedFile) => {
    setBusy(true);
    clearError();
    try {
      changeLook({ picture: await loadPicture(file, async (data) => (await convert({ data })).data) });
    } catch (cause) {
      setError(cause instanceof TooLarge ? "choose.tooLarge" : "choose.unreadable");
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, clearError, choose: () => pickPicture((file) => void take(file)) };
}
