# AGENTS.md

Instructions for AI coding agents working on AuroraOS.
Humans should read [README.md](./README.md) first; this file holds the extra
context an agent needs.

## Project in one paragraph

AuroraOS is a fictional operating system that runs entirely in the browser.
There is no backend, no real kernel and nothing is written to the user's
machine. A single state machine (`osState`) decides which screen is rendered:
power on, boot, BIOS, install, first-run setup, login, desktop, BSOD, repair,
recovery, shutdown. The app is exported as a static site and hosted on GitHub
Pages at <https://ezdev0.github.io/AuroraOS/>.

## Setup commands

```bash
npm ci                 # install exactly what the lockfile pins
npm run dev            # dev server on http://localhost:3000
npm run build          # production static export into ./out
npm run lint           # Next.js / ESLint
npm run typecheck      # tsc --noEmit (currently reports pre-existing errors)
npm run test           # Vitest, single run
npm run test:watch     # Vitest in watch mode
```

### Test toolchain is not in the lockfile yet

The test dependencies are intentionally **not** listed in `package.json`.
Adding them without regenerating `package-lock.json` would make `npm ci` fail,
and the deployment workflow uses `npm ci`.

Install them on demand:

```bash
npm run test:install   # npm install --no-save ... (see package.json)
npm test
```

**To make this permanent** (recommended, do it once and commit the lockfile):

```bash
npm install -D vitest@^2.1.9 @vitejs/plugin-react@^4.3.4 jsdom@^25.0.1 \
  @testing-library/react@^16.1.0 @testing-library/dom@^10.4.0
git add package.json package-lock.json
```

After that, delete the `test:install` script and the "Install test toolchain"
step in `.github/workflows/tests.yml`.

## Repository layout

```text
pages/                      Next.js Pages Router entry points
  _app.tsx                  providers, next/font, global CSS
  index.tsx                 renders <AuroraOS />
  globals.css               Tailwind layers, CSS variables, custom keyframes
components/aurora/
  aurora-os.tsx             state machine -> screen switch
  screens/                  boot, bios, install, setup, login, bsod, ...
  desktop/                  desktop environment, windows, taskbar, icons
  apps/                     explorer, terminal, settings, notepad, ...
components/ui/              Radix-based primitives (shadcn style)
context/aurora-context.tsx  global state, actions, localStorage persistence
lib/                        types, virtual file system, app registry, helpers
hooks/                      useIsMobile, useToast
tests/                      Vitest suite (see below)
```

## Architecture rules

- **One source of truth.** All OS state lives in `context/aurora-context.tsx`.
  Screens and apps read it through `useAurora()`. Do not add a second store.
- **The file system is a plain tree** of `File | Folder | Shortcut`
  (`lib/aurora-types.ts`), seeded by `lib/filesystem.ts`. Never mutate it in
  place; go through the context actions so persistence stays correct.
- **Path helpers in `lib/filesystem-utils.ts` must stay pure.** They must not
  mutate the array passed to them. This was a real bug (fixed in 0.1.2).
- **Never hardcode `/Users/User/...`.** The account name is configurable;
  always build paths from `userSettings.username`. This was a real bug
  (fixed in 0.1.2).
- **Every app in `lib/app-registry.ts`** needs `id`, `name.de`, `name.en`,
  `icon`, `component` and `defaultSize`.
- **UI text is bilingual.** Screens hold a local `T` object switched on
  `userSettings.language` (`'de' | 'en'`). App names come from
  `app.name[userSettings.language]` with `app.name.en` as fallback.
- **Client-side only.** The app is a static export, so there is no server at
  runtime: no API routes, no `getServerSideProps`, no runtime `fetch` to an
  own backend.

## Code style

- TypeScript, strict mode. React 18 function components with hooks.
- Tailwind utility classes; use `cn()` from `lib/utils.ts` to merge them.
- `'use client'` belongs on components under `components/` and `context/`.
  **Not** in `pages/` (Pages Router does not use it).
- Config files are ESM (`.mjs`). Use `import`, never `require()`.
- Timers: `ReturnType<typeof setTimeout>`, never `NodeJS.Timeout` (browser code).
- Imports use the `@/` alias, without a file extension.
- Comments and all documentation in **English**.

## Common pitfalls in this codebase

These have all caused real bugs. The suite in `tests/repo/` guards against them.

1. **Side effects inside a state updater.** React Strict Mode calls updaters
   twice. Put `setTimeout`, `setOsState` and similar into an effect.
2. **Timers tracked by array index.** Use named handles and clear every one in
   the effect cleanup. An index shift once left an interval running forever.
3. **Counters declared in the render body** (`let n = 0`) reset on every
   render. Use `useRef`. See "Known issues" below.
4. **Mouse-only event handlers.** Use pointer events
   (`onPointerDown` + `setPointerCapture`) so mouse, touch and pen all work.
5. **Removing a handler during a refactor.** `onTouchEnd` on desktop icons was
   dropped once and mobile users could no longer open anything.
6. **Tailwind classes referenced but never defined**
   (`animate-spin-slow`, `system-instability`). If you use a custom class, add
   it to `tailwind.config.mjs` or `pages/globals.css`.

## Testing

```bash
npm test                       # everything
npx vitest run tests/lib       # one directory
npx vitest run -t "findFile"   # one test by name
```

Layout:

| Directory | What it covers |
| --- | --- |
| `tests/lib/` | Pure logic: path helpers, virtual file system, app registry, `cn()` |
| `tests/context/` | `AuroraProvider` behaviour: windows, clamping, state machine |
| `tests/repo/` | Build and deployment invariants, plus regression guards |

`tests/repo/` reads source files as text and asserts that a previously fixed
bug has not come back. These tests are deliberately strict. If one fails,
read the message before changing the assertion: it usually means a real
regression, not a stale test.

When you fix a bug, **add a guard for it** in `tests/repo/regression-guards.test.ts`.

There is no browser end-to-end suite. Interactions that need a real browser
(dragging a window with a finger, fullscreen, the BIOS sensor animation) must
be verified by hand.

## Build and deployment

- `.github/workflows/deploy.yml` builds the static export and deploys to Pages.
  On pull requests it builds and verifies only; on `main` it also deploys.
- `.github/workflows/tests.yml` runs `npm test` and `tsc --noEmit`.
- The build runs with `NEXT_PUBLIC_BASE_PATH=/AuroraOS` so assets resolve under
  the project sub-path.
- `public/.nojekyll` must exist, otherwise Pages hides the `_next/` directory.
- `postcss.config.mjs` must exist, otherwise Tailwind is never compiled and the
  whole UI renders unstyled.
- GitHub Pages had to be enabled once by hand
  (**Settings -> Pages -> Source: GitHub Actions**). `actions/configure-pages`
  cannot do it with the default `GITHUB_TOKEN`.

## Pull request instructions

- **Branch from `main`. Never commit directly to `main`. Never merge without
  the repository owner's approval.**
- Title format: `<area>: <imperative summary>`, for example
  `desktop: open icons with a single tap on touch devices`.
- **Everything written into the repository is in English**: code, comments,
  commit messages, PR titles and descriptions, README, CHANGELOG, AGENTS.md
  and any prompt written for another AI.
- Every PR updates `CHANGELOG.md` under `## [Unreleased]`, using the
  Keep a Changelog sections (`Added`, `Changed`, `Fixed`, `Removed`).
- The PR body states what was verified automatically and what was not. Do not
  claim a browser test that was not run.
- Both workflows must be green before asking for a review.

## Known issues (not fixed yet)

- `components/aurora/screens/cloud-repair-screen.tsx` declares
  `let packetCounter = 0;` in the render body. It resets on every render, so
  packet elements can receive duplicate React keys. Move it to a `useRef`,
  the way `update-screen.tsx` already does.
- `components/aurora/screens/terminal.tsx` only knows `help`, `clear` and
  `exit`; `allowExtraCommands` in `DeveloperSettings` is never read.
- Windows can be dragged but not resized; `defaultSize` is final.
- `next@14.1.0` has published security advisories (issue #3). The static export
  has no server, so server-side advisories do not apply to the deployed site,
  but the dev server is affected. Upgrade is planned separately.
- 38 outdated dependencies (issue #4).
- `firebase`, `date-fns` and `recharts` are declared in `package.json` but
  never imported.
- `build_prompt.md` (~500 KB) and `target_tech_spec.pdf` (~2.8 MB) are committed
  to the repository root.
- `npm run typecheck` currently reports pre-existing errors, which is why
  `next.config.mjs` sets `typescript.ignoreBuildErrors`. Do not add new ones.
