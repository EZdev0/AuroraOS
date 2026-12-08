import { describe, expect, it } from 'vitest';
import { findFileByPath, findFolderByPath } from '@/lib/filesystem-utils';
import { initialFileSystem } from '@/lib/filesystem';
import type { Folder } from '@/lib/aurora-types';

const fs: Folder = initialFileSystem;

describe('findFolderByPath', () => {
  it('returns the root for an empty path', () => {
    expect(findFolderByPath(fs, [])).toBe(fs);
  });

  it('finds a nested folder', () => {
    const desktop = findFolderByPath(fs, ['Users', 'User', 'Desktop']);
    expect(desktop).not.toBeNull();
    expect(desktop?.type).toBe('folder');
    expect(desktop?.name).toBe('Desktop');
  });

  it('matches folder names case-insensitively', () => {
    expect(findFolderByPath(fs, ['users', 'user', 'desktop'])).not.toBeNull();
  });

  it('returns null for a folder that does not exist', () => {
    expect(findFolderByPath(fs, ['Users', 'Nobody'])).toBeNull();
  });

  it('does not return a file when a folder is asked for', () => {
    expect(findFolderByPath(fs, ['Users', 'User', 'Documents', 'welcome.txt'])).toBeNull();
  });

  it('does not mutate the path it is given', () => {
    const path = ['Users', 'User', 'Desktop'];
    findFolderByPath(fs, path);
    expect(path).toEqual(['Users', 'User', 'Desktop']);
  });
});

describe('findFileByPath', () => {
  it('returns null for an empty path', () => {
    expect(findFileByPath(fs, [])).toBeNull();
  });

  it('finds a file and exposes its content', () => {
    const file = findFileByPath(fs, ['Users', 'User', 'Documents', 'welcome.txt']);
    expect(file).not.toBeNull();
    expect(file?.type).toBe('file');
    expect(typeof file?.content).toBe('string');
    expect(file?.content.length).toBeGreaterThan(0);
  });

  it('matches file names case-insensitively', () => {
    expect(findFileByPath(fs, ['Users', 'User', 'Documents', 'WELCOME.TXT'])).not.toBeNull();
  });

  it('returns null for a file that does not exist', () => {
    expect(findFileByPath(fs, ['Users', 'User', 'Documents', 'nope.txt'])).toBeNull();
  });

  it('returns null when the parent folder does not exist', () => {
    expect(findFileByPath(fs, ['Nope', 'welcome.txt'])).toBeNull();
  });

  it('does not return a folder when a file is asked for', () => {
    expect(findFileByPath(fs, ['Users', 'User', 'Documents'])).toBeNull();
  });

  // Regression: the original implementation called path.pop() on the caller's
  // array, which silently corrupted the caller's path.
  it('does not mutate the path it is given', () => {
    const path = ['Users', 'User', 'Documents', 'welcome.txt'];
    findFileByPath(fs, path);
    expect(path).toEqual(['Users', 'User', 'Documents', 'welcome.txt']);
    expect(path).toHaveLength(4);
  });

  it('can be called twice with the same array and give the same result', () => {
    const path = ['Users', 'User', 'Documents', 'welcome.txt'];
    const first = findFileByPath(fs, path);
    const second = findFileByPath(fs, path);
    expect(first).toBe(second);
  });
});
