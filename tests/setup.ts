import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom does not implement a number of browser APIs this project uses.
// Polyfill only what is missing so a real implementation is never replaced.

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

// Pointer capture is used by the window drag implementation.
for (const method of ['setPointerCapture', 'releasePointerCapture'] as const) {
  if (typeof Element.prototype[method] !== 'function') {
    Element.prototype[method] = function noop() {};
  }
}
if (typeof Element.prototype.hasPointerCapture !== 'function') {
  Element.prototype.hasPointerCapture = function hasPointerCapture() {
    return false;
  };
}

// The terminal scrolls its history into view after every command.
if (typeof Element.prototype.scrollIntoView !== 'function') {
  Element.prototype.scrollIntoView = function noop() {};
}

// Radix primitives observe their trigger elements.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// The toast hook generates ids with crypto.randomUUID().
if (typeof globalThis.crypto === 'undefined') {
  (globalThis as { crypto?: Crypto }).crypto = {} as Crypto;
}
if (typeof globalThis.crypto.randomUUID !== 'function') {
  let counter = 0;
  (globalThis.crypto as { randomUUID: () => string }).randomUUID = () =>
    `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;
}

// Fullscreen is requested by pages/_app.tsx.
if (typeof document.documentElement.requestFullscreen !== 'function') {
  document.documentElement.requestFullscreen = () => Promise.resolve();
}
