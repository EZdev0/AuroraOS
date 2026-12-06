# AuroraOS

AuroraOS is a fictional operating system experience that runs entirely in the
browser. It is a single-page simulation built with Next.js and React: you power
on a virtual machine, watch it boot, step through a BIOS and a first-run setup,
log in, and use a small desktop environment with windows, a taskbar, a file
explorer, a terminal and a settings app. You can even break the system (by
deleting critical files) to trigger a simulated crash and a recovery flow.

> Status: MVP / Beta. This is an experimental project, not a real operating
> system.

## Live demo

When GitHub Pages is enabled for this repository, the simulation is published at:

```
https://ezdev0.github.io/AuroraOS/
```

See [Deploying to GitHub Pages](#deploying-to-github-pages) for the one-time
setup.

## Features

- Full power-on to desktop boot sequence (power screen, BIOS, install, setup).
- First-run setup: language selection and account creation.
- Login screen with an optional password.
- Desktop environment with draggable, focusable and maximizable windows.
- Built-in apps: File Explorer, Terminal, Settings, Notepad and more.
- A simulated BIOS utility with boot priority and developer options.
- Crash and recovery simulation (BSOD, repair and cloud-repair screens).
- Light and dark theme, plus English and German UI text.
- State persisted in the browser via `localStorage`.

## Tech stack

- [Next.js 14](https://nextjs.org/) (Pages Router)
- [React 18](https://react.dev/) with TypeScript
- [Tailwind CSS](https://tailwindcss.com/) with `tailwindcss-animate`
- [Radix UI](https://www.radix-ui.com/) primitives and [lucide-react](https://lucide.dev/) icons
- [react-hook-form](https://react-hook-form.com/) and [zod](https://zod.dev/) for forms and validation

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) 20 or newer and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Then open <http://localhost:3000> and click the power button to boot AuroraOS.

## Available scripts

| Command         | Description                                             |
| --------------- | ------------------------------------------------------- |
| `npm run dev`   | Start the local development server on port 3000.        |
| `npm run build` | Build the production static export into `./out`.        |
| `npm run start` | Serve the production build (only for non-static hosts). |
| `npm run lint`  | Run the Next.js/ESLint checks.                          |

## Project structure

```text
.
├── pages/                # Next.js Pages Router entry points
│   ├── _app.tsx          # Global providers, fonts and styles
│   ├── index.tsx         # Renders the <AuroraOS /> root component
│   └── globals.css       # Tailwind layers and CSS variables / theme
├── components/
│   ├── aurora/           # The simulation itself
│   │   ├── aurora-os.tsx # State machine that picks the active screen
│   │   ├── screens/      # Boot, BIOS, setup, login, BSOD, recovery, ...
│   │   ├── desktop/      # Desktop environment, windows, taskbar, icons
│   │   └── apps/         # Explorer, Terminal, Settings, Notepad, ...
│   └── ui/               # Reusable Radix-based UI primitives
├── context/
│   └── aurora-context.tsx# Global OS state, actions and persistence
├── lib/                  # Types, in-memory file system and helpers
├── hooks/                # useIsMobile, useToast
└── next.config.mjs       # Static export + GitHub Pages configuration
```

## How it works

The whole experience is driven by a single state machine. `context/aurora-context.tsx`
holds an `osState` value (for example `off`, `booting`, `bios`, `login`,
`desktop`, `bsod`, `recovery`) together with the virtual file system and user
settings. `components/aurora/aurora-os.tsx` reads that state and renders the
matching screen. User settings and the file system are saved to `localStorage`
so your session survives a page reload.

## Deploying to GitHub Pages

This repository ships with a GitHub Actions workflow
(`.github/workflows/deploy.yml`) that builds the static export and deploys it to
GitHub Pages.

One-time setup:

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

The workflow builds the site with `NEXT_PUBLIC_BASE_PATH=/AuroraOS` so all
assets resolve under the project sub-path, uploads the `./out` folder and
deploys it. When it finishes, the site is live at
`https://ezdev0.github.io/AuroraOS/`.

### Why the extra configuration?

- `output: 'export'` turns the app into plain HTML/CSS/JS that any static host
  can serve.
- `images.unoptimized: true` is required because the Next.js image optimizer
  needs a server, which GitHub Pages does not provide.
- `basePath` / `assetPrefix` make every link and asset resolve under
  `/AuroraOS` instead of the domain root.
- `public/.nojekyll` stops GitHub Pages from running Jekyll, which would
  otherwise ignore the `_next` folder.

## License

See [LICENSE](./LICENSE).
