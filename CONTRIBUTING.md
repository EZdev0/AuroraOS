# Contributing to AuroraOS

## Before you start

```bash
npm install
npm run dev
```

Read [docs/AUDIT.md](docs/AUDIT.md) first: section E lists the open follow-up
items, which is the best place to find something worth doing.

## Workflow

1. Branch from `main`. Use a descriptive prefix:
   - `feat/` for new functionality
   - `fix/` for bug fixes
   - `docs/` for documentation only
   - `chore/` for tooling and dependencies
2. Keep a pull request focused on one concern. The smaller it is, the faster it
   gets reviewed.
3. Before opening the pull request:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
4. Open the pull request against `main`. CI runs the same three commands.

## Language

Everything in the repository is written in English: code, comments, commit
messages, documentation, issues and pull request descriptions.

## Commit messages

Conventional Commits:

```
fix(build): add PostCSS config so Tailwind is compiled
feat(terminal): add the dir command
docs(readme): document the preview script
```

## Code conventions

- TypeScript everywhere, no `any` unless there is a comment explaining why.
- Styling through Tailwind utility classes and the CSS variables in
  `styles/globals.css`. Do not hard-code hex colours in components; use the
  semantic tokens (`bg-background`, `text-primary`, ...) so light and dark mode
  both keep working.
- New shared state goes into `context/aurora-context.tsx`, not into a second
  context.
- New user-facing strings must exist in both English and German, following the
  `translations` pattern used in `bios-screen.tsx` and `settings.tsx`.
- Browser-only APIs (`window`, `document`, `localStorage`) belong inside
  `useEffect`, never in the render body.

## Adding an app or a screen

See the "How the simulation works" section of the [README](README.md).

## Reporting bugs

Include the browser and version, the OS state you were in (power on, BIOS,
desktop, ...), the steps to reproduce, and the browser console output.
