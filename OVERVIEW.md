# Glass window

Shows the whole window, or the left sidebar alone, as frosted glass: only the colors of a blurred wallpaper show
through, at one lightness, so text stays readable. Menus, dialogs, diffs and the terminal stay solid.

- Settings > Plugins > Glass window: choose a picture of your own. No wallpaper comes with the plugin, and until one is
  chosen it changes nothing. How far the glass reaches, how strong its colors are, and whether the page is a panel set
  into the glass or reaches to the edges is set there too. Kept on each device.
- A picture is blurred on the device and only that small copy is kept. One the app can't read itself (HEIC) is
  converted by the Mac the daemon runs on, with `sips`, and its files are removed at once.
- Works in the desktop app and the browser, in every theme. It does nothing in the native mobile apps.
- With the panel, the Mac window's red, yellow and green buttons move 8px down, level with its head.
- It wins over the Glass sidebar plugin where both are on.

It adds a stylesheet to the app's page, found by test IDs and Paseo's color variables. A Paseo update may change those;
disable the plugin to get the plain window back.
