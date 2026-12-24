# Glass window

Shows the whole window, or the left sidebar alone, as frosted glass over a wallpaper of your choice. Only the
wallpaper's colors show through, at one lightness, so text stays readable in light and dark themes. Menus, dialogs,
diffs, and the terminal stay solid.

## Setup

Open **Settings > Plugins > Glass window** and choose a picture. No wallpaper comes with the plugin, and nothing changes
until you choose one.

On the same screen you can set:

- whether the glass covers the whole window or only the sidebar
- whether the page and the right pane are rounded panels set into the glass, or reach the window edges
- how strong the wallpaper's colors are, separately for the page and the sidebar

The settings are in English or Japanese and are saved on each device.

## Your picture

The picture is blurred on your device, and only a small, blurred copy is saved there. If the app can't read the file
(HEIC, for example), it is sent to the machine the Paseo daemon runs on, converted with macOS's `sips`, and deleted there
right away. HEIC pictures therefore need a daemon running on a Mac. The plugin sends nothing anywhere else.

## Limitations

- It works in the desktop app and in the browser, and does nothing in the native mobile apps.
- It restyles Paseo's own page, so a Paseo update may break the look. Disable the plugin to get the plain window back.
- With rounded panels in the Mac desktop app, the window's red, yellow, and green buttons move down 8px to line up with
  the panel.
