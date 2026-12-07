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

The simulation is published on GitHub Pages:

```
https://ezdev0.github.io/AuroraOS/
```

Every push to `main` rebuilds and redeploys the site automatically.

## Features

- Full power-on to desktop boot sequence (power screen, BIOS, install, setup).
- First-run setup: language selection and account creation.
- Login screen with an optional password.
- Desktop environment with draggable, focusable and maximizable windows.
  Windows can be dragged by their title bar with a mouse, a finger or a pen.
- Window titles and desktop icons follow the selected UI language.
- Desktop icons open with a double-click (mouse), a single tap (touch / pen)
  or the Enter key.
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

Prerequisites: [Node.js](https://nodejs.org/) 20 or newer and npm (CI builds on
Node.js 22).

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

Window dragging (`components/aurora/desktop/app-window.tsx`) uses pointer
events with pointer capture, so the same code path handles mouse, touch and
pen. The final position is clamped by `moveWindow` in the context so a window
can never be dragged completely off-screen or under the taskbar.

## Deploying to GitHub Pages

This repository ships with a GitHub Actions workflow
(`.github/workflows/deploy.yml`) that builds the static export and deploys it to
GitHub Pages.

### One-time setup (already done for this repository)

GitHub Pages has to be switched on once by a repository admin. The workflow
cannot do this by itself: the `enablement` option of `actions/configure-pages`
only works with a personal access token or a GitHub App token, not with the
default `GITHUB_TOKEN`.

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab, select **Deploy to GitHub Pages** and click
   **Run workflow** (or push a new commit to `main`).

If you fork the repository, repeat these steps in your fork. Until step 2 is
done, the workflow fails in the **Configure Pages** step with
`Get Pages site failed ... Not Found` and nothing is published.

### What the workflow does

- **Pull requests:** build and verify only. This is the build test; nothing is
  deployed.
- **Push to `main` / manual run:** build, verify, upload `./out` and deploy.

The build runs with `NEXT_PUBLIC_BASE_PATH=/AuroraOS` so all assets resolve
under the project sub-path. The verify step checks that `index.html`,
`.nojekyll` and `_next/` exist, that asset URLs start with `/AuroraOS/_next/`
and that the compiled Tailwind CSS contains the theme variables.

### Why the extra configuration?

- `output: 'export'` turns the app into plain HTML/CSS/JS that any static host
  can serve.
- `images.unoptimized: true` is required because the Next.js image optimizer
  needs a server, which GitHub Pages does not provide.
- `basePath` / `assetPrefix` make every link and asset resolve under
  `/AuroraOS` instead of the domain root.
- `public/.nojekyll` stops GitHub Pages from running Jekyll, which would
  otherwise ignore the `_next` folder.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## License

See [LICENSE](./LICENSE).
