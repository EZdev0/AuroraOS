# AuroraOS

A browser-based operating system simulation. AuroraOS boots, runs a BIOS setup,
installs itself, shows a desktop with draggable windows, and can be crashed into
a blue screen and repaired again. Everything runs client-side in React. There is
no backend, no real kernel and nothing is written to your machine.

**Live demo:** https://ezdev0.github.io/AuroraOS/ (after the first Pages deployment, see [Deployment](#deployment))

---

## Table of contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [How the simulation works](#how-the-simulation-works)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)
- [License](#license)

---

## What it does

| Area | Description |
| --- | --- |
| Power on | A power button boots the virtual machine, with an optional auto-fullscreen mode. |
| BIOS | `AuroraBIOS Setup Utility` with dashboard, performance, boot order, language and exit tabs. Live fake sensor readings for CPU temperature, fan RPM and VCORE. |
| Install | Simulated installation on a virtual 512 GB drive, followed by a first-run setup wizard (welcome, language, account, updates). |
| Desktop | Icon grid, draggable and minimisable windows, taskbar, light and dark theme. |
| Apps | Explorer, Settings, Terminal, Notepad, Zip Manager, Cleaner, Installer and a renderer for custom app manifests. |
| Failure modes | Blue screen, repair screen, cloud repair, recovery, `no OS found` and `boot device not found` states. |
| Languages | English and German, switchable in BIOS and in Settings. |

## Tech stack

| Layer | Choice | Version |
| --- | --- | --- |
| Framework | Next.js, Pages Router, static export | 14.2.x |
| UI library | React | 18 |
| Language | TypeScript, `strict: true` | 5.x |
| Styling | Tailwind CSS + CSS variables | 3.4.x |
| Components | Radix UI primitives, shadcn-style wrappers | - |
| Icons | lucide-react | 0.344.x |
| Forms | react-hook-form + zod | - |
| Hosting | GitHub Pages via GitHub Actions | - |

There is no database, no authentication and no server runtime. All state lives
in React context for the duration of the browser session.

## Getting started

### Requirements

- Node.js 18.17 or newer (Node 20 LTS recommended)
- npm 9 or newer

### Install and run

```bash
git clone https://github.com/EZdev0/AuroraOS.git
cd AuroraOS
npm install
npm run dev
```

Open http://localhost:3000 and click the power button.

### Build the production site locally

```bash
npm run build      # writes the static site to ./out
npm run preview    # serves ./out on http://localhost:3000
```

To reproduce exactly what GitHub Pages serves (including the `/AuroraOS`
sub-path), build with the base path set:

```bash
npm run build:pages
npm run preview
```

## Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload on port 3000. |
| `npm run build` | Static export into `./out`. |
| `npm run build:pages` | Static export with `NEXT_PUBLIC_BASE_PATH=/AuroraOS`, same output as CI. |
| `npm run preview` | Serves the contents of `./out` locally. |
| `npm run start` | Next.js production server. Not used for Pages, kept for other hosts. |
| `npm run lint` | ESLint with `next/core-web-vitals`. |
| `npm run typecheck` | `tsc --noEmit` across the whole project. |

## Project structure

```
AuroraOS/
├── .github/workflows/
│   ├── ci.yml                 Typecheck, lint and build on every pull request
│   ├── deploy-pages.yml       Build and publish to GitHub Pages on push to main
│   └── vibeworks-check.yml    Scheduled secret, vulnerability and pattern scan
├── components/
│   ├── aurora/
│   │   ├── aurora-os.tsx      State machine renderer: picks the screen for the current OS state
│   │   ├── apps/              Windowed applications (explorer, settings, notepad, ...)
│   │   ├── desktop/           Desktop environment, window chrome, taskbar, icons
│   │   └── screens/           Full-screen states (boot, BIOS, install, login, BSOD, ...)
│   └── ui/                    Radix-based design system primitives
├── context/
│   └── aurora-context.tsx     Single source of truth: OS state, filesystem, windows, settings
├── hooks/                     useIsMobile, useToast
├── lib/
│   ├── app-registry.ts        Maps app ids to components, icons and default window sizes
│   ├── aurora-types.ts        Shared TypeScript types and zod schemas
│   ├── filesystem.ts          Initial virtual C: drive
│   ├── filesystem-utils.ts    Path lookup helpers
│   └── utils.ts               `cn` class name helper
├── pages/
│   ├── _app.tsx               Fonts, providers, document head
│   └── index.tsx              Renders <AuroraOS />
├── public/                    Static files copied verbatim into the export
├── styles/globals.css         Tailwind layers, theme variables, custom animations
├── next.config.mjs            Static export, base path, image settings
├── postcss.config.js          Tailwind + autoprefixer pipeline
└── tailwind.config.mjs        Design tokens, fonts, keyframes
```

## How the simulation works

1. `context/aurora-context.tsx` holds an `osState` value such as `off`,
   `booting`, `bios`, `desktop` or `bsod`, plus the virtual filesystem, the open
   windows, the theme and the user settings.
2. `components/aurora/aurora-os.tsx` is a switch over `osState` and renders the
   matching screen component. Unknown states fall back to a placeholder screen,
   so adding a state never produces a blank page.
3. Screens and apps call context actions (`setOsState`, `reboot`,
   `rebootToBios`, `openWindow`, ...) instead of mutating state directly.
4. Deleting a file marked `isSystem` raises the simulated system load. Above the
   threshold the UI starts to jitter and eventually switches to the blue screen,
   from which the repair and recovery screens can restore the system.

### Adding a new app

1. Create the component in `components/aurora/apps/your-app.tsx`.
2. Register it in `lib/app-registry.ts` with an id, a bilingual name, a
   lucide icon, the component and a default window size.
3. If it should appear on the desktop, leave `isUtility` unset; utility apps are
   filtered out of the desktop shortcut list in `lib/filesystem.ts`.

### Adding a new screen

1. Create the component in `components/aurora/screens/your-screen.tsx`.
2. Add the new state to the `OSState` union in `lib/aurora-types.ts`.
3. Add a `case` for it in `components/aurora/aurora-os.tsx`.

## Deployment

The site is published by `.github/workflows/deploy-pages.yml` on every push to
`main`, and can also be triggered manually from the Actions tab.

One-time repository setup:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` or run the *Deploy to GitHub Pages* workflow manually.

The workflow does the following:

| Step | Purpose |
| --- | --- |
| `actions/configure-pages@v5` | Reports the site URL and the base path (`/AuroraOS`). |
| `npm install` | Installs dependencies. |
| `npm run build` with `NEXT_PUBLIC_BASE_PATH` | Produces `./out` with every asset prefixed correctly. |
| `touch out/.nojekyll` | Stops Jekyll from deleting the `_next` folder. |
| `actions/upload-pages-artifact@v3` | Packages `./out`. |
| `actions/deploy-pages@v4` | Publishes it to the `github-pages` environment. |

Why each setting in `next.config.mjs` matters for Pages:

- `output: 'export'` - Pages serves static files only, there is no Node runtime.
- `basePath` / `assetPrefix` - a project site lives under `/AuroraOS/`, so every
  route and bundle URL needs that prefix. It is inlined at build time.
- `trailingSlash: true` - Pages has no rewrite engine, so each route must exist
  as `route/index.html`.
- `images.unoptimized: true` - `next/image` optimisation requires a server.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Page loads but is completely unstyled | PostCSS config missing, so Tailwind never compiled | `postcss.config.js` must exist at the repository root. |
| 404 on every `_next/...` file on Pages | Jekyll strips folders starting with `_` | Ensure `out/.nojekyll` is created by the workflow. |
| Blank page with `ChunkLoadError` on Pages | `basePath` was not set at build time | Build with `NEXT_PUBLIC_BASE_PATH=/AuroraOS`. |
| Workflow fails with `Resource not accessible by integration` | Pages source is not set to GitHub Actions | Settings → Pages → Source → GitHub Actions. |
| Fullscreen never activates | Browsers block fullscreen without a user gesture | Click anywhere; the app retries on the first click or tap. |
| Deployment succeeds but shows the old build | Browser cache | Hard reload, or check the commit SHA in the Actions run. |

## Known limitations

- State is in-memory only. A page reload resets the whole machine.
- The terminal understands `help`, `clear` and `exit` only.
- Several apps (Cleaner, Zip Manager, Installer) are placeholders.
- Desktop window dragging is designed for pointer input; touch support is partial.
- See [docs/AUDIT.md](docs/AUDIT.md) for the full list of open items.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: branch from `main`, keep pull
requests focused, run `npm run typecheck && npm run lint && npm run build`
before opening one.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
