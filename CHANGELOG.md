# Changelog

All notable changes to AuroraOS are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed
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
  it works for mouse, touch and pen, and the gesture stays bound to the header
  even when the pointer moves off it. `onLostPointerCapture` / `pointercancel`
  clean the gesture up, so an interrupted drag can no longer leave a window
  stuck to the pointer. `touch-none` on the header stops the page from
  scrolling during a drag, and a press on the minimize / maximize / close
  buttons no longer starts a drag.
- **Window title bars always showed the English app name.** They now use
  `app.name[language]` with the English name as the fallback, matching the
  labels already used on the desktop icons.
- **Desktop icons could not be opened on touch devices.** The `onTouchEnd` handler was dropped
  in the 0.1.2 refactor, leaving only double-click and Enter. Icons now open with a single tap
  on touch / pen and keep double-click for the mouse. The tap opens on `click` rather than on
  `touchend`, so no follow-up click reaches the window that has just been opened.
- **Pages workflow: removed `enablement: true`.** The 0.1.2 entry claimed this would enable
  GitHub Pages automatically. That was wrong: `actions/configure-pages` documents that
  `enablement` requires a token other than `GITHUB_TOKEN`, and the deploy run on `main` after
  0.1.2 failed again. Pages has to be enabled once by hand
  (Settings -> Pages -> Source: "GitHub Actions").

### Changed
- The **Configure Pages** step now runs after build and verification, so a code problem and a
  missing Pages setup are reported as two clearly different failures.
- README: the deployment section describes the required one-time manual Pages step, what the
  workflow does on pull requests versus `main`, and the tap / double-click behaviour.
- Notepad: removed an outdated comment and a needless array copy (`findFileByPath` no longer
  mutates its input since 0.1.2).

## [0.1.2] - 2026-12-06 (PR #7)

### Fixed
- **`findFileByPath` mutated its input** (`path.pop()` on the caller's array). It now uses
  `slice`, returns a typed `File | null`, and no longer needs defensive copies at call sites.
- **Install screen:** the progress interval was torn down and recreated on every step, and side
  effects ran inside a state updater (double-invoked by React Strict Mode). Progress is now a
  single interval; the current step and completed steps are derived from progress.
- **Update screen:** timers were tracked by array index. When developer mode was being *disabled*
  no packet interval existed, the indexes shifted and the install interval was never cleared.
  Timers now use named handles and are all cleared on unmount. `packetCounter` no longer resets
  on each render, and the packet callback is stable.
- **Desktop icons** opened `/Users/User/Desktop/...` regardless of the configured account name, so
  folders and files on the desktop could not be opened after a custom username was set.
  Shortcut labels now also respect the selected UI language.
- **Maximized windows** used the full viewport height and slid under the taskbar; they now leave
  room for the taskbar (same as mobile windows).
- **Window ids** were `win-<timestamp>` and could collide when two windows opened in the same
  millisecond; a monotonic counter is appended.
- Removed the duplicated `'use client'` directive in `context/aurora-context.tsx`.

### Changed
- CI actions upgraded to Node 24 based majors (`checkout@v5`, `setup-node@v5`,
  `upload-pages-artifact@v4`); build runs on Node 22.
- The Pages workflow now also runs on pull requests as a build test (no deployment) and verifies
  the export: `index.html`, `.nojekyll`, `_next/`, the `/AuroraOS` base path in asset URLs and
  compiled Tailwind CSS.

### Known regressions introduced by this release
- Touch support for desktop icons was removed by accident (fixed in Unreleased).
- `configure-pages` was set to `enablement: true`, which does not work with `GITHUB_TOKEN`
  (corrected in Unreleased). The GitHub Pages deployment therefore still did not publish.

## [0.1.1] - 2026-12-06 (PR #5)

### Added
- `README.md` with project overview, setup, architecture and deployment guide.
- `.github/workflows/deploy.yml` GitHub Pages workflow.
- `postcss.config.mjs` so Tailwind directives are compiled (the UI was previously unstyled).
- `public/.nojekyll` so GitHub Pages serves the `_next/` directory.

### Changed
- `next.config.mjs`: static export (`output: 'export'`), `trailingSlash`, `images.unoptimized`,
  `basePath` / `assetPrefix` from `NEXT_PUBLIC_BASE_PATH`.

### Fixed
- Notepad loads real file content from the virtual file system.
- PlaceholderApp no longer crashes on unknown app ids.
- Explorer resolves `.` and `..`, keeps sidebar and address bar.

## Known issues
- `next@14.1.0` has published security advisories (issue #3). The static export has no server,
  so server-side advisories (middleware, Server Actions, image optimizer) do not apply to the
  Pages deployment, but the dev server is still affected. Upgrade planned in a separate PR.
- 38 outdated dependencies (issue #4).
- `firebase`, `date-fns` and `recharts` are declared but not imported anywhere.
- `build_prompt.md` (~500 KB) and `target_tech_spec.pdf` (~2.8 MB) are committed to the repo root.
