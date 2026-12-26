# Multi-Clock

🇬🇧 English · [🇪🇸 Español](README.es.md)

A compact desktop clock widget that shows the current time in several cities at once, and lets you pick a moment in the past or future to see what time it will be (or was) everywhere else.

Built with Electron, React and TypeScript. The same UI also runs in a browser.

## Features

- **Live clocks** for any number of cities, with seconds, date, UTC offset, hour difference from the reference city, a day/night icon and the country flag.
- **Time travel:** drag the slider (±7 days, in 15-minute steps), use the −1 day / −1 h / +1 h / +1 day buttons, or type an exact date and time. Every city updates to that moment. **Now** returns to live time.
- **Reference city:** click a city to make it the reference. Cities on a different calendar day than the reference are flagged ("a day later", "a day earlier"), and the exact date and time field is interpreted in the reference city's time zone.
- **Edit and remove:** double-click a city to edit its name or time zone; right-click for an Edit / Remove menu. The edit dialog also has a **Remove** button below **Save**.
- **Reorder:** drag cities into any order, or press **Sort by time** to order them by current local time, ascending.
- **Add cities** with the **+** button (any IANA time zone, searchable). The list, order, reference city and panel state are saved between sessions.
- **Collapsible time controls**, so the cities are the main content.
- **Desktop widget behaviour (Electron):** system tray icon, closing the window keeps the app running in the tray, optional *Always on top* and *Start with Windows*, and a single running instance.

The app makes no network requests and uses no external API; everything runs locally.

## Requirements

- [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/). It is developed with Node.js 26 and pnpm 12.
- Windows to build the installer (`pnpm dist` targets Windows).

## Getting started

```bash
pnpm install
```

If `node_modules/electron/dist` is missing after installing, download the Electron binary manually:

```bash
node node_modules/electron/install.js
```

### Commands

| Command          | What it does                                                                 |
| ---------------- | ---------------------------------------------------------------------------- |
| `pnpm dev`       | Runs the UI in the browser at <http://localhost:5173> with hot reload.        |
| `pnpm typecheck` | Type-checks the project (`tsc --noEmit`).                                     |
| `pnpm build`     | Type-checks and builds the UI into `dist/`.                                   |
| `pnpm start`     | Builds and opens the desktop app with Electron.                               |
| `pnpm dist`      | Builds and creates a Windows installer in `release/` (electron-builder, NSIS). |
| `pnpm icon`      | Regenerates `icon.png` (dependency-free script in `tools/`).                  |

There is no linter or test suite configured yet.

## Installer

`pnpm dist` produces `release/Multi-Clock Setup <version>.exe`, a one-click per-user installer that does not require administrator rights. The installer is **not code-signed** by default, so Windows SmartScreen will show an "unknown publisher" warning.

### Code signing

electron-builder signs the installer automatically when it finds a code-signing certificate; with no certificate it just skips signing. To sign, set these environment variables in the same shell before running `pnpm dist`:

```powershell
$env:CSC_LINK = "C:\path\to\certificate.pfx"   # path to the .pfx/.p12 file (or a base64 string)
$env:CSC_KEY_PASSWORD = "<certificate password>"
pnpm dist
```

Never commit the certificate or its password (`*.pfx` and `*.p12` are in `.gitignore`). You need a code-signing certificate that Windows trusts, issued by a public CA or by your organization's internal CA (trusted on managed machines). A self-signed certificate does not remove the SmartScreen warning. How quickly SmartScreen stops warning depends on the certificate type and reputation, so confirm it with whoever issues the certificate.

## Web version

`pnpm build` outputs static files to `dist/` that any static host can serve. They must be served over HTTP: opening `dist/index.html` directly from disk does not work in browsers. The web version has no tray, *Always on top* or *Start with Windows*, and it is not an installable PWA.

## Tech stack

React 19, TypeScript, Vite, [Mantine](https://mantine.dev/) (UI), [Zustand](https://zustand-demo.pmnd.rs/) (state, persisted in `localStorage`), [dnd-kit](https://dndkit.com/) (drag and drop), [lucide-react](https://lucide.dev/) (icons), [flag-icons](https://github.com/lipis/flag-icons) and [countries-and-timezones](https://github.com/manuelmhtr/countries-and-timezones) (flags), Electron and electron-builder.

## Project structure

```
electron/main.cjs        Electron main process: window, tray, settings
src/lib/time.ts          Pure time zone functions (no React)
src/store/               Zustand stores (clock.ts; add new ones here)
src/hooks/               Custom hooks (useInstant, future TanStack Query hooks)
src/components/          UI: CityList, CityRow, TimeControls, CityModal, ...
tools/make-icon.cjs      Icon generator
```

See [CLAUDE.md](CLAUDE.md) for a deeper description of the architecture and design decisions.
