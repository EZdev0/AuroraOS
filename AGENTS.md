# AGENTS.md

Instructions for AI coding agents working on AuroraOS. Humans should read
[README.md](./README.md) first; this file holds the extra context an agent
needs.

## Project in one paragraph

AuroraOS is a fictional operating system that runs entirely in the browser.
There is no backend, no real kernel and nothing is written to the user's
machine. A single state machine (`osState`) decides which screen is rendered:
power on, boot, BIOS, install, first-run setup, login, desktop, BSOD, repair,
recovery and shutdown. The app is exported as a static site and hosted on
GitHub Pages at <https://ezdev0.github.io/AuroraOS/>.

## Mandatory workflow

1. Read the repository and every Markdown file first (`README.md`,
   `CHANGELOG.md`, this file, `build_prompt.md` and files under `docs/`).
2. Check the current branch, open pull requests, recent deploys and GitHub
   Pages status before editing.
3. Use Context7 for current framework documentation when touching Next.js,
   React, Tailwind or Vitest. Use public web research for GitHub Actions and
   Pages behaviour.
4. Plan before editing. Work on a branch from `main`, never directly on `main`.
5. Add or update tests for every fixed bug.
6. Update English documentation (`README.md`, `CHANGELOG.md`, this file and a
   dated worklog under `docs/` when the work is non-trivial).
7. Never merge without the repository owner's explicit approval.

## Setup commands

```bash
npm ci                 # install exactly what the lockfile pins
npm run dev            # dev server on http://localhost:3000
npm run build          # production static export into ./out
npm run lint           # Next.js / ESLint
npm run typecheck      # tsc --noEmit (currently reports pre-existing errors)
npm run test:install   # temporary Vitest toolchain, does not edit the lockfile
npm run test           # Vitest, single run
npm run test:watch     # Vitest in watch mode
```

### Test toolchain is not in the lockfile yet

The test dependencies are intentionally **not** listed in `package.json`.
Adding them without regenerating `package-lock.json` would make `npm ci` fail,
and the deployment workflow uses `npm ci`. The current CI installs them with
`npm run test:install`.

To make this permanent, run locally and commit the changed lockfile:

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
  screens/                  boot, BIOS, install, setup, login, BSOD, repair
  desktop/                  desktop environment, windows, taskbar, icons
  apps/                     Explorer, Terminal, Settings, Notepad, utilities
components/ui/              Radix-based primitives (shadcn style)
context/aurora-context.tsx  global state, actions, localStorage persistence
lib/                        types, virtual file system, app registry, helpers
hooks/                      useIsMobile, useToast
tests/                      Vitest suite and source-text regression guards
docs/                       dated worklogs and audits
```

## Architecture rules

- **One source of truth.** All OS state lives in `context/aurora-context.tsx`.
  Screens and apps read it through `useAurora()`. Do not add a second store.
- **The file system is a plain tree** of `File | Folder | Shortcut`, seeded by
  `lib/filesystem.ts`. Never mutate it in place.
- **Path helpers in `lib/filesystem-utils.ts` must stay pure.** They must not
  mutate the array passed to them.
- **Never hardcode `/Users/User/...`.** The account name is configurable; build
  paths from `userSettings.username`.
- **Every app in `lib/app-registry.ts`** needs `id`, `name.de`, `name.en`,
  `icon`, `component` and `defaultSize`.
- **UI text is bilingual.** Screens hold a local `T` object switched on
  `userSettings.language`. App names come from `app.name[userSettings.language]`
  with `app.name.en` as fallback.
- **Client-side only.** The app is a static export, so there is no server at
  runtime: no API routes, no `getServerSideProps`, no runtime backend calls.

## Code style

- TypeScript, strict mode. React 18 function components with hooks.
- Tailwind utility classes; use `cn()` from `lib/utils.ts` to merge them.
- `'use client'` belongs on interactive modules under `components/`, `context/`
  and `hooks/`. **Not** in `pages/`.
- Config files are ESM (`.mjs`). Use `import`, never `require()`.
- Timers: `ReturnType<typeof setTimeout>` / `ReturnType<typeof setInterval>`,
  never `NodeJS.Timeout` in browser code.
- Imports use the `@/` alias, without a file extension.
- Comments and all repository documentation are in **English**.

## Common pitfalls guarded by tests

These have all caused real bugs. `tests/repo/regression-guards.test.ts` should
fail if they come back.

1. Side effects inside a state updater. React Strict Mode calls updaters twice.
2. Timers tracked by array index. Use named handles and clear every one.
3. Counters declared in the render body. Use `useRef` when the value must
   survive a render.
4. Mouse-only event handlers. Use pointer events and pointer capture.
5. Removing mobile handlers during refactors.
6. Tailwind classes referenced but never defined.
7. Static-export invariants: `.nojekyll`, PostCSS config, exactly one Pages
   deploy workflow, project base path and unoptimized images.

## Testing

```bash
npm run test:install           # only needed until the test deps are in the lockfile
npm test                       # everything
npx vitest run tests/lib       # one directory
npx vitest run -t "findFile"   # one test by name
```

| Directory | What it covers |
| --- | --- |
| `tests/lib/` | Pure logic: path helpers, virtual file system, app registry, `cn()` |
| `tests/context/` | `AuroraProvider`: windows, clamping, state machine, theme, language |
| `tests/repo/` | Build/deploy invariants and regression guards |

When you fix a bug, add a guard in `tests/repo/regression-guards.test.ts` or a
focused behavioural test in `tests/lib/` / `tests/context/`.

There is no browser end-to-end suite yet. Interactions that need a real browser
(dragging a window with a finger, fullscreen, the full boot/setup/login path,
BIOS animation and recovery) must be verified manually and stated honestly in
the PR body.

## CI and deployment

- `.github/workflows/tests.yml` runs Vitest as a blocking job and TypeScript as
  a reporting-only job. Type-check is non-blocking until the pre-existing type
  errors are fixed.
- `.github/workflows/deploy.yml` builds the static export on pull requests and
  deploys it only from `main`.
- The build runs with `NEXT_PUBLIC_BASE_PATH=/AuroraOS` so assets resolve under
  the project sub-path.
- `public/.nojekyll` must exist, otherwise Pages hides `_next/`.
- `postcss.config.mjs` must exist, otherwise Tailwind is never compiled.
- GitHub Pages must be enabled once by an admin: **Settings -> Pages -> Source:
  GitHub Actions**. `actions/configure-pages` cannot do it with `GITHUB_TOKEN`.

## Pull request instructions

- Branch from `main`. Never commit directly to `main`. Never merge without the
  repository owner's approval.
- Title format: `<area>: <imperative summary>`.
- Everything written into the repository is in English: code, comments, commit
  messages, PR titles/descriptions, README, CHANGELOG, AGENTS.md and prompts.
- Every PR updates `CHANGELOG.md` under `## [Unreleased]`.
- The PR body states what was verified automatically and what was not. Do not
  claim a browser test that was not run.
- Both workflows should be green before asking for review. If a check is
  intentionally non-blocking, explain why.

## Known issues

- `components/aurora/apps/terminal.tsx` only knows `help`, `clear` and `exit`;
  `allowExtraCommands` in `DeveloperSettings` is never read.
- Windows can be dragged but not resized; `defaultSize` is final.
- `next@14.1.0` has published security advisories (issue #3). The static export
  has no server, but the dev server is affected. Upgrade separately.
- 38 outdated dependencies (issue #4).
- `firebase`, `date-fns` and `recharts` are declared but never imported.
- `build_prompt.md` (~500 KB) and `target_tech_spec.pdf` (~2.8 MB) are committed
  to the repository root.
- `npm run typecheck` currently reports pre-existing errors, which is why
  `next.config.mjs` sets `typescript.ignoreBuildErrors`.
- No Playwright / browser end-to-end suite yet.
