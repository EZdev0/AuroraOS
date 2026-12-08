# AuroraOS

AuroraOS is a fictional operating system experience that runs entirely in the
browser. It is a single-page simulation built with Next.js and React: power on
a virtual machine, step through BIOS and first-run setup, log in and use a
small desktop with windows, a taskbar, Explorer, Terminal, Settings and Notepad.
Deleting critical virtual files can trigger a simulated crash and recovery.

> Status: MVP / Beta. This is an experiment, not a real operating system.

## Live demo

<https://ezdev0.github.io/AuroraOS/>

Every push to `main` rebuilds and redeploys the site automatically.

## Features

- Power-on, BIOS, installation, first-run setup and login flows.
- Draggable, focusable, minimizable and maximizable windows.
- Mouse, touch and pen input for window dragging and desktop icons.
- English and German UI text, light / dark themes and browser persistence.
- Virtual file system, Explorer, Terminal, Settings, Notepad and utility apps.
- Simulated BSOD, local repair and cloud-repair flows.

## Tech stack

- Next.js 14 Pages Router and React 18 with TypeScript
- Tailwind CSS and `tailwindcss-animate`
- Radix UI primitives and `lucide-react`
- Vitest, jsdom and Testing Library for automated tests
- GitHub Actions and GitHub Pages

## Getting started

Prerequisites: Node.js 20 or newer and npm. CI uses Node.js 22.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000> and click the power button.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Build the static export into `./out`. |
| `npm run start` | Start a production Next.js server (not used by Pages). |
| `npm run lint` | Run Next.js / ESLint checks. |
| `npm run typecheck` | Run `tsc --noEmit`. Pre-existing errors are reported by CI. |
| `npm run test:install` | Install the temporary Vitest toolchain without changing the lockfile. |
| `npm test` | Run every Vitest test once. |
| `npm run test:watch` | Run Vitest in watch mode. |

The test packages are temporarily installed with `--no-save`. See
[AGENTS.md](./AGENTS.md) for the reason and the one-time command that makes the
test toolchain a permanent part of `package-lock.json`.

## Testing and CI

```bash
npm ci
npm run test:install
npm test
npm run typecheck
npm run build
```

Tests are split into three layers:

| Directory | Coverage |
| --- | --- |
| `tests/lib/` | Path helpers, virtual file system, app registry and class merging. |
| `tests/context/` | Aurora context, state transitions and window management. |
| `tests/repo/` | Source-text guards for recurring build and runtime regressions. |

`.github/workflows/tests.yml` runs Vitest as a blocking check on pull requests
and `main`. TypeScript is visible but reporting-only until the repository's
pre-existing errors are fixed. `.github/workflows/deploy.yml` independently
builds and verifies the static export; it only deploys on `main`.

There is not yet a real-browser end-to-end suite. Touch dragging, fullscreen,
the complete installation flow and recovery should still be checked manually.

## Project structure

```text
pages/                      Next.js Pages Router entry points and global CSS
components/aurora/screens/  boot, BIOS, setup, login, crash and recovery
components/aurora/desktop/  desktop, taskbar, windows and icons
components/aurora/apps/     Explorer, Terminal, Settings, Notepad, utilities
components/ui/              reusable Radix-based primitives
context/aurora-context.tsx  global OS state, actions and persistence
lib/                        types, virtual file system, app registry, helpers
hooks/                      responsive and toast hooks
tests/                      Vitest suite and repository regression guards
```

## How it works

`context/aurora-context.tsx` holds the OS state, open windows, virtual file
system and user settings. `components/aurora/aurora-os.tsx` renders the screen
for the current state. Settings and the file system are persisted in
`localStorage`.

Window dragging uses pointer events and pointer capture, so mouse, touch and
pen share one code path. The context clamps the final position so a window
cannot be dragged completely off-screen or under the taskbar.

## GitHub Pages

The repository exports plain HTML, CSS and JavaScript using
`output: 'export'`. The workflow builds with
`NEXT_PUBLIC_BASE_PATH=/AuroraOS`, verifies the export and deploys `./out`.

One-time setup for a fork:

1. Open **Settings -> Pages**.
2. Set **Build and deployment -> Source** to **GitHub Actions**.
3. Run **Deploy to GitHub Pages** or push to `main`.

The default `GITHUB_TOKEN` cannot enable Pages through the `enablement` input;
an administrator must do this once.

Important files:

- `next.config.mjs`: static export, trailing slash, base path and unoptimized images.
- `postcss.config.mjs`: compiles Tailwind; without it the UI is unstyled.
- `public/.nojekyll`: makes Pages serve `_next/` assets.
- `.github/workflows/deploy.yml`: build, export verification and deployment.

## Contributing and agent instructions

Read [AGENTS.md](./AGENTS.md) before changing the repository. It defines the
architecture rules, failure patterns, required tests, documentation language
and pull-request workflow. Repository documentation, comments, commit messages
and PR text are written in English.

See [CHANGELOG.md](./CHANGELOG.md) for user-facing changes and
[`docs/WORKLOG-2026-12-07.md`](./docs/WORKLOG-2026-12-07.md) for the latest
engineering audit and verification record.

## License

See [LICENSE](./LICENSE).
