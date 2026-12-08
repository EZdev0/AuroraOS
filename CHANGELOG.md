# Changelog

All notable changes to AuroraOS are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- `AGENTS.md` with the repository architecture, setup and test commands,
  recurring failure patterns, GitHub Pages invariants and pull-request rules
  for coding agents.
- A Vitest suite for path helpers, the virtual file system, the app registry,
  `cn()` and the Aurora context (window management, state transitions, theme
  and language).
- Repository regression guards for every recurring bug fixed since 0.1.1:
  static-export files, PostCSS, ESM config, browser timer types, Pages Router
  directives, configurable user paths, immutable path helpers, touch input,
  packet counters, bilingual titles, maximized-window bounds and unique ids.
- `.github/workflows/tests.yml`: a blocking Vitest job and a reporting-only
  TypeScript job on pull requests and `main`.
- `docs/WORKLOG-2026-12-07.md` with root causes, changed files, verification
  status, conflict analysis and remaining risks.

### Fixed
- **Cloud Repair could create duplicate packet keys and leak timers.** Its
  packet counter now survives renders in a ref, the completion callback is
  stable, interval handles are named and browser-compatible timer types replace
  `NodeJS.Timeout`.
- **`pages/index.tsx` contained an App Router directive.** The unnecessary
  `'use client'` directive was removed from the Pages Router entry point.
- **The BIOS fan icon did not spin.** `animate-spin-slow` is now backed by a
  three-second linear animation in the Tailwind theme.
- **High simulated system load had no visual effect.** The existing
  `system-instability` state now applies a subtle screen shake, with an opt-out
  for people who prefer reduced motion.
- **Fonts were downloaded twice and could fall back after removing the CSS
  import.** The Tailwind font families now use the CSS variables created by
  `next/font`, and the duplicate Google Fonts stylesheet import is gone.
- **The ESM Tailwind config used CommonJS `require`.** `tailwindcss-animate` is
  now loaded with an ESM import. Tailwind also scans `context`, `hooks` and
  `lib`, so utilities used outside pages and components are retained.
- **The custom App used a Node-only timeout type and an extension-qualified
  TypeScript import.** Its timer now uses `ReturnType<typeof setTimeout>`, the
  toast hook import is extensionless, and the unnecessary App Router
  `'use client'` directive was removed from the Pages Router entry point.
- **Windows could only be dragged with a mouse.** The title bar used
  `mousedown` / `mousemove` / `mouseup`, so windows could not be moved on touch
  or pen devices. Dragging now uses pointer events with `setPointerCapture`, so
  it works for mouse, touch and pen. Interrupted gestures are cleaned up and
  `touch-none` prevents page scrolling during a drag.
- **Window title bars always showed the English app name.** They now use
  `app.name[language]` with the English name as the fallback.
- **Desktop icons could not be opened on touch devices.** Icons now open with
  a single tap on touch / pen and keep double-click for the mouse.
- **Pages workflow: removed `enablement: true`.** This option requires a token
  other than `GITHUB_TOKEN`; Pages is enabled once by an administrator instead.

### Changed
- Added real `test`, `test:watch`, `test:install` and `typecheck` scripts to
  `package.json`, matching the commands documented in `AGENTS.md`.
- The **Configure Pages** step now runs after build and verification, so code
  failures and repository setup failures are reported separately.
- README documents testing, CI and `AGENTS.md`.
- Notepad no longer makes a needless defensive path copy.

## [0.1.2] - 2026-12-06 (PR #7)

### Fixed
- **`findFileByPath` mutated its input** (`path.pop()` on the caller's array).
  It now uses `slice`, returns a typed `File | null`, and no longer needs
  defensive copies at call sites.
- **Install screen:** progress now uses one interval and derives the current and
  completed steps instead of running side effects inside a state updater.
- **Update screen:** named timer handles replace array positions, every timer is
  cleaned up and the packet callback is stable.
- **Desktop icons** build paths from the configured username and respect the
  selected UI language.
- **Maximized windows** leave room for the taskbar.
- **Window ids** append a monotonic counter so same-millisecond opens cannot
  collide.
- Removed the duplicated `'use client'` directive in the Aurora context.

### Changed
- CI actions upgraded to Node-24-based majors; builds run on Node 22.
- The Pages workflow also runs on pull requests as a build test and verifies
  `index.html`, `.nojekyll`, `_next/`, the `/AuroraOS` asset base path and the
  compiled Tailwind theme.

## [0.1.1] - 2026-12-06 (PR #5)

### Added
- `README.md` with project overview, setup, architecture and deployment guide.
- `.github/workflows/deploy.yml` GitHub Pages workflow.
- `postcss.config.mjs` so Tailwind directives are compiled.
- `public/.nojekyll` so GitHub Pages serves the `_next/` directory.

### Changed
- `next.config.mjs`: static export, trailing slash, unoptimized images and the
  GitHub Pages base path / asset prefix.

### Fixed
- Notepad loads real file content from the virtual file system.
- PlaceholderApp no longer crashes on unknown app ids.
- Explorer resolves `.` and `..` while preserving the sidebar and address bar.

## Known issues
- `next@14.1.0` has published security advisories (issue #3). The static export
  has no server, but the development server is still affected. Upgrade in a
  separate PR.
- 38 outdated dependencies (issue #4).
- `firebase`, `date-fns` and `recharts` are declared but not imported.
- `build_prompt.md` (~500 KB) and `target_tech_spec.pdf` (~2.8 MB) are committed
  to the repository root.
- TypeScript reports pre-existing errors; the CI job is reporting-only until
  they are fixed.
- There is no real-browser end-to-end suite yet.
