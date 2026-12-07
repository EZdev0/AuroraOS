import { describe, expect, it } from 'vitest';
import { standardApps } from '@/lib/app-registry';

describe('standardApps', () => {
  it('is not empty', () => {
    expect(standardApps.length).toBeGreaterThan(0);
  });

  it('gives every app a unique id', () => {
    const ids = standardApps.map(app => app.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('registers the core apps', () => {
    const ids = standardApps.map(app => app.id);
    expect(ids).toContain('explorer');
    expect(ids).toContain('settings');
    expect(ids).toContain('terminal');
  });

  it('gives every app a German and an English name', () => {
    for (const app of standardApps) {
      expect(typeof app.name.en, `${app.id} is missing an English name`).toBe('string');
      expect(app.name.en.length).toBeGreaterThan(0);
      expect(typeof app.name.de, `${app.id} is missing a German name`).toBe('string');
      expect(app.name.de!.length).toBeGreaterThan(0);
    }
  });

  it('gives every app an icon and a component', () => {
    for (const app of standardApps) {
      expect(app.icon, `${app.id} is missing an icon`).toBeTruthy();
      expect(app.component, `${app.id} is missing a component`).toBeTruthy();
    }
  });

  it('gives every app a usable default size', () => {
    for (const app of standardApps) {
      expect(app.defaultSize, `${app.id} is missing a default size`).toBeTruthy();
      expect(app.defaultSize.width).toBeGreaterThan(0);
      expect(app.defaultSize.height).toBeGreaterThan(0);
    }
  });
});
