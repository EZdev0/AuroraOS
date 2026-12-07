import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { AuroraProvider, useAurora } from '@/context/aurora-context';
import { ToastProvider } from '@/hooks/use-toast';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuroraProvider>{children}</AuroraProvider>
    </ToastProvider>
  );
}

function setup() {
  return renderHook(() => useAurora(), { wrapper });
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('AuroraProvider defaults', () => {
  it('starts powered off with no windows', () => {
    const { result } = setup();
    expect(result.current.osState).toBe('off');
    expect(result.current.windows).toEqual([]);
  });

  it('exposes the app registry', () => {
    const { result } = setup();
    expect(Array.isArray(result.current.appRegistry)).toBe(true);
    expect(result.current.appRegistry.length).toBeGreaterThan(0);
  });

  it('starts with a username and a language', () => {
    const { result } = setup();
    expect(result.current.userSettings.username.length).toBeGreaterThan(0);
    expect(['de', 'en']).toContain(result.current.userSettings.language);
  });
});

describe('window management', () => {
  it('opens a window for a registered app', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    expect(result.current.windows).toHaveLength(1);
    expect(result.current.windows[0].appId).toBe('explorer');
  });

  // Regression: ids were `win-<timestamp>` and collided inside one millisecond.
  it('gives every window a unique id', () => {
    const { result } = setup();
    act(() => {
      result.current.openWindow('explorer');
      result.current.openWindow('terminal');
    });
    const ids = result.current.windows.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('closes a window again', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const id = result.current.windows[0].id;
    act(() => result.current.closeWindow(id));
    expect(result.current.windows).toHaveLength(0);
  });

  it('minimizes and restores a window without removing it', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const id = result.current.windows[0].id;

    act(() => result.current.minimizeWindow(id));
    expect(result.current.windows).toHaveLength(1);
    expect(result.current.windows[0].isMinimized).toBe(true);

    act(() => result.current.minimizeWindow(id));
    expect(result.current.windows[0].isMinimized).toBe(false);
  });

  it('toggles the maximized state', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const id = result.current.windows[0].id;
    const before = result.current.windows[0].isMaximized;

    act(() => result.current.maximizeWindow(id));
    expect(result.current.windows[0].isMaximized).toBe(!before);
  });

  it('gives a window the default size of its app', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const app = result.current.appRegistry.find(a => a.id === 'explorer');
    expect(result.current.windows[0].size.width).toBe(app!.defaultSize.width);
    expect(result.current.windows[0].size.height).toBe(app!.defaultSize.height);
  });

  it('redirects a direct installer call to the settings app', () => {
    const { result } = setup();
    act(() => result.current.openWindow('installer'));
    expect(result.current.windows).toHaveLength(1);
    expect(result.current.windows[0].appId).toBe('settings');
  });
});

describe('moveWindow clamping', () => {
  it('keeps a window reachable when dragged far to the right', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const id = result.current.windows[0].id;

    act(() => result.current.moveWindow(id, { x: 99999, y: 99999 }));

    const moved = result.current.windows[0];
    expect(moved.position.x).toBeLessThanOrEqual(window.innerWidth - 100);
    expect(Number.isFinite(moved.position.y)).toBe(true);
  });

  it('keeps a window reachable when dragged far to the left', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const win = result.current.windows[0];

    act(() => result.current.moveWindow(win.id, { x: -99999, y: -99999 }));

    const moved = result.current.windows[0];
    expect(moved.position.x).toBeGreaterThanOrEqual(-moved.size.width + 100);
  });

  it('applies a position that is already inside the viewport unchanged', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const id = result.current.windows[0].id;

    act(() => result.current.moveWindow(id, { x: 120, y: 80 }));

    expect(result.current.windows[0].position.x).toBe(120);
    expect(result.current.windows[0].position.y).toBe(80);
  });

  it('ignores a move for an unknown window id', () => {
    const { result } = setup();
    act(() => result.current.openWindow('explorer'));
    const before = result.current.windows[0].position;

    act(() => result.current.moveWindow('does-not-exist', { x: 500, y: 500 }));

    expect(result.current.windows[0].position).toEqual(before);
  });
});

describe('state machine and theme', () => {
  it('moves through the boot states', () => {
    const { result } = setup();
    act(() => result.current.setOsState('booting'));
    expect(result.current.osState).toBe('booting');
    act(() => result.current.setOsState('desktop'));
    expect(result.current.osState).toBe('desktop');
  });

  it('toggles the theme between light and dark', () => {
    const { result } = setup();
    const before = result.current.theme;
    act(() => result.current.toggleTheme());
    expect(result.current.theme).not.toBe(before);
    expect(['light', 'dark']).toContain(result.current.theme);
  });

  it('updates user settings through the setter', () => {
    const { result } = setup();
    act(() => result.current.setUserSettings(prev => ({ ...prev, username: 'Ada' })));
    expect(result.current.userSettings.username).toBe('Ada');
  });

  it('switches the UI language', () => {
    const { result } = setup();
    act(() => result.current.setUserSettings(prev => ({ ...prev, language: 'en' })));
    expect(result.current.userSettings.language).toBe('en');
  });
});
