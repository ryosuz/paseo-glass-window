# Glass window

A [Paseo](https://paseo.sh) plugin that shows the whole window, or the left sidebar alone, as frosted glass over a
wallpaper of your choice.

Only the wallpaper's colors show through, at one lightness, so text stays readable in light and dark themes. Menus,
dialogs, diffs, and the terminal stay solid. Sidebar rows and tabs get translucent hover and selection colors to match.

| | Light | Dark |
|---|---|---|
| Sidebar open | ![Light theme with the sidebar open](assets/light.png) | ![Dark theme with the sidebar open](assets/dark.png) |
| Sidebar closed | ![Light theme with the sidebar closed](assets/light-no-sidebar.png) | ![Dark theme with the sidebar closed](assets/dark-no-sidebar.png) |

With the glass area set to **Sidebar only**, the page stays solid:

![Light theme with glass on the sidebar only](assets/light-sidebar-only.png)

## Install

```bash
paseo plugin add git:ryosuz/paseo-glass-window
```

Then open **Settings → Plugins → Glass window** and choose a picture. Until you choose one, nothing changes.

Requires Paseo 0.22.2 or later. It works in the desktop app and in the browser, not in the native mobile apps.

## Settings

| Setting | Options |
|---|---|
| Glass area | Whole window, Sidebar only |
| Page layout | Inset panels, Edge to edge |
| Page color strength | Subtle, Medium, Strong |
| Sidebar color strength | Subtle, Medium, Strong |

| Light | Dark |
|---|---|
| ![The settings in the light theme](assets/settings-light.png) | ![The settings in the dark theme](assets/settings-dark.png) |

The settings are in English or Japanese, following the app's language, and are saved on each device.

## Your picture

Your picture is blurred on your device, and only a small, blurred copy is saved there. If the app can't read the file
(HEIC, for example), it is sent to the machine the Paseo daemon runs on and converted with macOS's `sips`. The
temporary files are deleted right away. HEIC conversion therefore needs a daemon running on a Mac.

## Limitations

The plugin styles Paseo's own page through its test IDs and color variables, which aren't a public API. A Paseo update
may break the look. If that happens, disable the plugin to get the plain window back.

With inset panels in the Mac desktop app, the window's red, yellow, and green buttons move down 8px to line up with the
panel. This also relies on a part of Paseo that isn't a public API.

## Development

```bash
npm install
npm run typecheck
paseo plugin install "$PWD"
paseo plugin reload glass-window   # after a change
```

| File | What is in it |
|---|---|
| `client/paseo.ts` | Selectors for the parts of Paseo's page: check here first after an update |
| `client/colors.ts` | The glass's colors and strengths |
| `client/style.ts` | The stylesheet |
| `client/web.ts` | Puts the stylesheet on the page |
| `client/titlebar.ts` | Moves the Mac window's buttons |
| `client/look.ts` | The settings' values |
| `client/settings.tsx` | The settings screen |
| `client/picture.ts` | Choosing and blurring a picture |
| `client/messages.ts`, `client/locales/` | The texts in English and Japanese |
| `server/`, `shared/` | HEIC conversion |

## License

[MIT](LICENSE)
