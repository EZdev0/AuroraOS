import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// These tests read the source as text. They guard against bugs that have
// already been fixed once, so a refactor cannot silently bring them back.
// If one of them fails, read the message first: it usually means a real
// regression, not a stale assertion.

const root = fileURLToPath(new URL('../..', import.meta.url));

const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'out', 'tests']);
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.mjs', '.js', '.jsx']);

function listSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      listSourceFiles(full, acc);
    } else if (SOURCE_EXTENSIONS.has(extname(entry))) {
      acc.push(full);
    }
  }
  return acc;
}

function read(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8');
}

const sourceFiles = listSourceFiles(root);
const relative = (file: string) => file.slice(root.length).replace(/\\/g, '/');

describe('deployment invariants', () => {
  // Without .nojekyll, GitHub Pages hides every directory starting with an
  // underscore, including _next. The whole site would load without assets.
  it('ships public/.nojekyll', () => {
    expect(existsSync(join(root, 'public/.nojekyll'))).toBe(true);
  });

  // Without a PostCSS config, Tailwind directives are never compiled and the
  // entire UI renders unstyled.
  it('ships a PostCSS config so Tailwind is compiled', () => {
    expect(existsSync(join(root, 'postcss.config.mjs'))).toBe(true);
  });

  it('keeps exactly one GitHub Pages deployment workflow', () => {
    const workflowDir = join(root, '.github/workflows');
    const deployWorkflows = readdirSync(workflowDir).filter(name => {
      const content = readFileSync(join(workflowDir, name), 'utf8');
      return content.includes('actions/deploy-pages');
    });
    expect(
      deployWorkflows,
      'two deploy workflows would overwrite each other on Pages',
    ).toHaveLength(1);
  });

  it('configures the static export for a project sub-path', () => {
    const config = read('next.config.mjs');
    expect(config).toContain("output: 'export'");
    expect(config).toContain('NEXT_PUBLIC_BASE_PATH');
    expect(config).toContain('unoptimized');
  });

  // enablement requires a PAT or a GitHub App token, not GITHUB_TOKEN. Setting
  // it made the deploy fail twice with "Get Pages site failed ... Not Found".
  it('does not try to enable Pages from the default token', () => {
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).not.toMatch(/enablement:\s*true/);
  });
});

describe('module system', () => {
  // tailwind.config.mjs used require() and crashed as an ES module.
  it('uses no CommonJS require() in .mjs config files', () => {
    const offenders = sourceFiles
      .filter(file => file.endsWith('.mjs'))
      .filter(file => /\brequire\s*\(/.test(readFileSync(file, 'utf8')))
      .map(relative);
    expect(offenders, 'ESM files must use import, not require()').toEqual([]);
  });
});

describe('browser-only code', () => {
  // NodeJS.Timeout is a Node type. Browser timers return a number.
  it('uses no NodeJS.Timeout in application code', () => {
    const offenders = sourceFiles
      .filter(file => /NodeJS\.Timeout/.test(readFileSync(file, 'utf8')))
      .map(relative);
    expect(
      offenders,
      'use ReturnType<typeof setTimeout> / setInterval instead',
    ).toEqual([]);
  });

  // 'use client' belongs to the App Router. This project uses the Pages Router.
  it("uses no 'use client' directive under pages/", () => {
    const offenders = sourceFiles
      .filter(file => relative(file).startsWith('/pages/'))
      .filter(file => /^\s*['"]use client['"]/m.test(readFileSync(file, 'utf8')))
      .map(relative);
    expect(offenders, 'the Pages Router has no server components').toEqual([]);
  });

  it("declares 'use client' at most once per file", () => {
    const offenders = sourceFiles
      .filter(file => {
        const matches = readFileSync(file, 'utf8').match(/^\s*['"]use client['"]/gm);
        return (matches?.length ?? 0) > 1;
      })
      .map(relative);
    expect(offenders).toEqual([]);
  });
});

describe('configurable account name', () => {
  // Desktop icons were hardcoded to /Users/User/Desktop, so nothing on the
  // desktop opened once the account had a custom name.
  it('hardcodes no /Users/User path in application code', () => {
    const offenders = sourceFiles
      .filter(file => !relative(file).startsWith('/lib/filesystem.ts'))
      .filter(file => /['"`][^'"`]*\/Users\/User\//.test(readFileSync(file, 'utf8')))
      .map(relative);
    expect(
      offenders,
      'build desktop paths from userSettings.username',
    ).toEqual([]);
  });
});

describe('pure path helpers', () => {
  // findFileByPath called path.pop() on the caller's array.
  it('does not mutate the path array in filesystem-utils', () => {
    const source = read('lib/filesystem-utils.ts');
    expect(source).not.toMatch(/path\.(pop|shift|splice|reverse|sort)\s*\(/);
    expect(source).toContain('path.slice');
  });
});

describe('pointer input', () => {
  // Window dragging was mouse-only, so windows could not be moved by touch.
  it('drags windows with pointer events and pointer capture', () => {
    const source = read('components/aurora/desktop/app-window.tsx');
    expect(source).toContain('onPointerDown');
    expect(source).toContain('onPointerMove');
    expect(source).toContain('setPointerCapture');
    expect(source).toContain('onPointerCancel');
    expect(source).toContain('onLostPointerCapture');
    expect(source).not.toContain('onMouseDown');
    // Without touch-none the page scrolls instead of the window moving.
    expect(source).toContain('touch-none');
  });

  // onTouchEnd was dropped in a refactor and mobile users could open nothing.
  it('opens desktop icons from a tap as well as a double-click', () => {
    const source = read('components/aurora/desktop/app-icon.tsx');
    expect(source).toContain('onDoubleClick');
    expect(source).toMatch(/pointerType|onTouchEnd|onClick/);
  });
});

describe('render-body state', () => {
  // `let counter = 0` in a render body resets on every render, which produced
  // duplicate React keys for the animated packets.
  const screensWithPackets = [
    'components/aurora/screens/update-screen.tsx',
    'components/aurora/screens/cloud-repair-screen.tsx',
  ];

  for (const file of screensWithPackets) {
    it(`keeps the packet counter in a ref in ${file.split('/').pop()}`, () => {
      const source = read(file);
      expect(
        /let\s+packetCounter\s*=/.test(source),
        'a counter in the render body resets on every render, use useRef',
      ).toBe(false);
      expect(source).toMatch(/packetCounter\s*=\s*useRef/);
    });
  }
});

describe('bilingual UI', () => {
  // Title bars showed the English name regardless of the chosen language.
  it('resolves the window title from the selected language', () => {
    const source = read('components/aurora/desktop/app-window.tsx');
    expect(source).toContain('app.name[userSettings.language]');
    expect(source).toContain('app.name.en');
  });
});

describe('taskbar clearance', () => {
  // Maximized windows used the full viewport height and slid under the taskbar.
  it('reserves room for the taskbar when maximizing', () => {
    const source = read('context/aurora-context.tsx');
    expect(source).toContain('TASKBAR_HEIGHT');
    expect(source).toMatch(/window\.innerHeight\s*-\s*TASKBAR_HEIGHT/);
  });

  // Window ids were `win-<timestamp>` and collided inside one millisecond.
  it('builds window ids from more than a timestamp', () => {
    const source = read('context/aurora-context.tsx');
    expect(source).toContain('windowIdCounter');
  });
});
