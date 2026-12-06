# Changelog

All notable changes to AuroraOS are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed
- **GitHub Pages deployment never published.** The first `Deploy to GitHub Pages` run failed with
  `Get Pages site failed ... Not Found` because Pages was not enabled. `configure-pages` now runs
  with `enablement: true`, which creates the Pages site with source "GitHub Actions" automatically.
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
