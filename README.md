# AuroraOS

AuroraOS is an experimental operating-system simulation that runs entirely in the browser. It is built with Next.js, React, TypeScript, Tailwind CSS, and Radix UI components.

> AuroraOS is a web simulation, not a real operating system. It does not manage hardware, replace a desktop OS, or provide production security guarantees.

## Live demo

After GitHub Pages is enabled for this repository, the deployment will be available at:

**https://ezdev0.github.io/AuroraOS/**

The Pages workflow builds and deploys the site automatically whenever changes are pushed to `main`. It can also be started manually from the Actions tab.

## Features

- Simulated power-on, BIOS, installation, setup, login, desktop, recovery, repair, update, and shutdown flows
- Windowed applications including Explorer, Settings, Terminal, Notepad, Installer, and system utilities
- Virtual file system stored in the browser
- Light and dark themes
- German and English interface options
- Simulated recovery and failure scenarios
- Static export suitable for GitHub Pages

## Technology

- Next.js 14 using the Pages Router
- React 18
- TypeScript
- Tailwind CSS 3
- Radix UI primitives
- Lucide icons

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- A modern browser with JavaScript enabled

## Local development

Clone the repository and install the locked dependencies:

```bash
git clone https://github.com/EZdev0/AuroraOS.git
cd AuroraOS
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build a static site

```bash
npm ci
npm run build
```

Next.js writes the static site to `out/`. To preview that exact output locally, use any static file server, for example:

```bash
npx serve out
```

The production build applies `/AuroraOS` as the base path only inside GitHub Actions. Local development and local static builds continue to use `/`.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy-pages.yml` performs these steps:

1. Checks out the repository.
2. Installs Node.js 20.
3. Configures GitHub Pages for Next.js.
4. Installs dependencies with `npm ci`.
5. creates the static export with `npm run build`.
6. Adds `out/.nojekyll` so GitHub Pages serves Next.js asset directories.
7. Uploads `out/` and deploys it with the official Pages action.

### One-time repository setting

A repository administrator must select **GitHub Actions** as the Pages source:

1. Open **Settings**.
2. Open **Pages** under **Code and automation**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push or merge a commit into `main`, or run the workflow manually.

The workflow requires these permissions, which are already declared in the workflow file:

- `contents: read`
- `pages: write`
- `id-token: write`

If organization policy restricts Actions, allow the official actions used by the workflow.

## Project structure

```text
.github/workflows/   Continuous integration and Pages deployment
components/aurora/   AuroraOS screens, desktop shell, and simulated apps
components/ui/       Reusable UI primitives
context/             Global AuroraOS state and actions
hooks/               Browser and toast hooks
lib/                 Types, virtual filesystem, app registry, and helpers
pages/               Next.js Pages Router entry points and global styles
```

## Browser data and privacy

AuroraOS stores its simulated settings and virtual file system in browser `localStorage`. Data stays in the current browser profile unless browser extensions, synchronization, or user actions copy it elsewhere.

Do not enter real passwords or sensitive data. Password handling in AuroraOS is part of the simulation and is not intended as authentication for a real service.

To reset the simulation, clear the site's storage in the browser or run the following command in the browser console while the site is open:

```javascript
localStorage.removeItem('aurora_settings');
localStorage.removeItem('aurora_filesystem');
localStorage.removeItem('aurora_is_installed');
location.reload();
```

## Troubleshooting

### The Pages URL returns 404

- Confirm that **Settings > Pages > Source** is set to **GitHub Actions**.
- Confirm that the `Deploy AuroraOS to GitHub Pages` workflow completed successfully on `main`.
- Use the exact project URL: `https://ezdev0.github.io/AuroraOS/`.

### The page loads without styles or scripts

The build must know the repository subpath. The workflow sets the GitHub environment automatically, and `next.config.mjs` emits asset URLs below `/AuroraOS`.

### The build fails before deployment

Run these commands locally and fix the first reported error:

```bash
npm ci
npm run build
```

### Fullscreen does not start automatically

Browsers usually require a user gesture for fullscreen. Click or tap the page. AuroraOS treats fullscreen as optional and continues to work when the browser rejects the request.

## Development notes

- GitHub Pages is static hosting. Do not add server-only APIs, middleware, request-time rendering, or other features that require a persistent Next.js server unless the deployment target changes.
- Keep repository-relative assets compatible with the configured base path.
- Prefer `npm ci` in CI so builds use the committed lockfile.
- Test the complete first-run path: power on, BIOS, installation, setup, restart, login, and desktop.

## Known limitations

- Several simulated applications are placeholders or partial implementations.
- The virtual file system is local to one browser profile.
- Fullscreen behaviour depends on browser permissions.
- AuroraOS has no backend, cloud synchronization, or real user authentication.
- The current automated verification script is local and is not part of the Pages deployment workflow.

## Contributing

1. Create a branch from `main`.
2. Keep changes focused and use English commit messages and pull requests.
3. Run `npm ci` and `npm run build`.
4. Test the affected simulation path in a browser.
5. Open a pull request with the change, validation results, and remaining limitations.

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
