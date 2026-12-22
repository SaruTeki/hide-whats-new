# Hide What's New

**The What's New shelf, gone from your Library home.**

A small [Millennium](https://steambrew.app/) plugin for the Steam desktop client.

[Showcase page](https://saruteki.github.io/hide-whats-new/) · [Download hide-whats-new.zip](https://github.com/SaruTeki/hide-whats-new/releases/download/v2.1.0/hide-whats-new.zip) · [Installation](#installation) · [How it works](#how-it-works)

`Steam` `Millennium` `Plugin 2.1.0` `No settings` `Reversible`

![Hide What's New showcase page](docs/assets/preview.jpg)

Hide What's New removes the **What's New** shelf from the Library **Home** page completely: the heading, the settings gear, the news cards and the empty space they leave behind. Your games, the other shelves and every other Steam window stay exactly as they are.

## What it does

- **Hides the whole shelf**: the title, the settings gear, the news cards and the leftover gap. No blank strip stays behind.
- **Finds the shelf by structure**: a list or grid with a settings gear after it, not Steam's changing class names. Two fallbacks exist for layout changes: a gear inside a panel, then a localized What's New heading (19 label variants across many languages).
- **Keeps up with Steam**: when Steam redraws Library Home, an observer hides the shelf again, with a 500 ms check as a safety net.
- **Stays reversible**: the plugin only sets a `data-hide-whats-new` attribute and adds one style rule. Disabling or unloading it removes both.
- **Needs nothing else**: no theme, no network access, no background service, no options to fill in.

## How it works

1. **Spot the shelf**: on Library Home, the plugin looks for every list or grid (`role="list"` or `role="grid"`). It walks up from the list until it finds a container whose only such list is that one and that also holds a settings gear after it.
2. **Fall back if needed**: if no list matches, it looks for a settings gear inside a panel, then for a What's New heading. The heading list has 19 variants, including English, French, German, Spanish, Italian, Dutch, Polish, Russian, Chinese, Japanese, Korean, Portuguese, Swedish, Danish, Norwegian and Turkish labels.
3. **Hide it all**: the shelf root and up to two single-child wrappers (the shelf's padding and animation wrappers) are marked hidden through one injected CSS rule, so no empty gap remains.
4. **Watch and clean up**: a `MutationObserver` plus a 500 ms interval re-run the check on page changes. Disabling or unloading the plugin removes the hidden marks and the style rule.

If the plugin cannot find the shelf, it does nothing. It never touches other shelves, game pages or other Steam windows.

## Installation

### Windows pack (recommended)

Download [`hide-whats-new.zip`](https://github.com/SaruTeki/hide-whats-new/releases/download/v2.1.0/hide-whats-new.zip) (version 2.1.0). It contains the plugin, `INSTALL_HIDE_WHATS_NEW.bat`, `UNINSTALL_HIDE_WHATS_NEW.bat` and `INSTALLATION.txt`.

1. Close Steam completely.
2. Unzip the pack into one folder and run `INSTALL_HIDE_WHATS_NEW.bat`.
   - The installer checks for Millennium 3.4 or newer, waits until Steam is closed, and copies the plugin to `Steam/millennium/plugins/`.
   - It asks for administrator permission only if Windows blocks the copy.
3. Start Steam, open **Steam -> Millennium -> Plugins** and enable **Hide What's New**. Restart Steam if Millennium asks.
4. Open **Library -> Home**. The What's New section is no longer shown.

### Manual install

1. Download [`dist/com.saruteki.hide-whats-new.star`](https://github.com/SaruTeki/hide-whats-new/releases/download/v2.1.0/com.saruteki.hide-whats-new.star).
2. Copy it to `Steam/millennium/plugins/`. On Windows this is usually `C:\Program Files (x86)\Steam\millennium\plugins\`.
3. Start Steam, open **Steam -> Millennium -> Plugins** and enable **Hide What's New**.
4. Open **Library -> Home**.

If an earlier Hide What's New `.star` file is still in the plugins folder, delete it first so only one copy is enabled.

The plugin is not signed. Millennium may show a warning; allow it.

## Disabling and uninstalling

- **Show the section again**: disable **Hide What's New** in **Steam -> Millennium -> Plugins** and reload the Steam interface.
- **Remove it**: close Steam and run `UNINSTALL_HIDE_WHATS_NEW.bat`, or delete `com.saruteki.hide-whats-new.star` from `Steam/millennium/plugins/`.
- The plugin settings page only shows a short note; there are no other options.

## Requirements

- The Steam desktop client with Millennium **3.4 or newer** (the plugin uses the current `.star` / Starlight format).
- No theme is required: it works with Steam's default look and alongside custom themes such as the [Silksong theme](https://saruteki.github.io/silksong/).
- Built for the current Steam Library interface. If Steam changes its layout and the plugin cannot find the shelf, it hides nothing.

## Build from source

Needs Node.js, npm and Python 3.

```sh
npm install
npm run check
npm run build
python pack/build-pack.py
```

- `npm run build` writes `dist/com.saruteki.hide-whats-new.star`.
- `python pack/build-pack.py` writes `dist/hide-whats-new.zip`; in a git checkout it also refreshes `hide-whats-new.zip` at the repository root.

## Project layout

- `millennium.toml`: plugin metadata (ID `com.saruteki.hide-whats-new`, version, build output).
- `backend/main.lua`: minimal Millennium plugin entry point.
- `frontend/index.tsx`: plugin registration, icon and settings page.
- `frontend/settings.tsx`: short note shown on the plugin settings page.
- `frontend/whats-new.ts`: finds the What's New section and hides it.
- `pack/`: Windows installer and uninstaller, `INSTALLATION.txt`, and the ZIP build script.
- `dist/com.saruteki.hide-whats-new.star`: built plugin, ready to copy into `Steam/millennium/plugins/`.
- `hide-whats-new.zip`: shareable Windows pack (plugin, installer, uninstaller, installation text), refreshed by `pack/build-pack.py`.
- `docs/`: showcase page for GitHub Pages (not needed to run the plugin).

## Credits

- Plugin created by **SaruTeki**.
- Showcase page fonts: **Cinzel** (Natanael Gama) and **Alegreya Sans** (Huerta Tipográfica), under SIL Open Font License 1.1 (see `docs/assets/fonts/`).
