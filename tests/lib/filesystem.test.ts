import { describe, expect, it } from 'vitest';
import { initialFileSystem } from '@/lib/filesystem';
import { standardApps } from '@/lib/app-registry';
import { findFolderByPath } from '@/lib/filesystem-utils';
import type { FileSystemItem, Folder } from '@/lib/aurora-types';

function walk(node: FileSystemItem, visit: (item: FileSystemItem) => void) {
  visit(node);
  if (node.type === 'folder') {
    for (const child of node.children) walk(child, visit);
  }
}

function collect(root: Folder): FileSystemItem[] {
  const all: FileSystemItem[] = [];
  walk(root, item => all.push(item));
  return all;
}

describe('initialFileSystem', () => {
  const all = collect(initialFileSystem);

  it('is rooted at the C: drive', () => {
    expect(initialFileSystem.type).toBe('folder');
    expect(initialFileSystem.name).toBe('C:');
    expect(initialFileSystem.isSystem).toBe(true);
  });

  it('gives every item a unique id', () => {
    const ids = all.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every item a non-empty name and a known type', () => {
    for (const item of all) {
      expect(item.name.length).toBeGreaterThan(0);
      expect(['file', 'folder', 'shortcut']).toContain(item.type);
    }
  });

  it('gives every item an owner', () => {
    for (const item of all) {
      expect(['system', 'user']).toContain(item.owner);
    }
  });

  it('gives every file string content', () => {
    for (const item of all) {
      if (item.type === 'file') {
        expect(typeof item.content).toBe('string');
      }
    }
  });

  it('has a user profile with a Desktop and a Documents folder', () => {
    expect(findFolderByPath(initialFileSystem, ['Users', 'User', 'Desktop'])).not.toBeNull();
    expect(findFolderByPath(initialFileSystem, ['Users', 'User', 'Documents'])).not.toBeNull();
  });

  it('fills the desktop with shortcuts only', () => {
    const desktop = findFolderByPath(initialFileSystem, ['Users', 'User', 'Desktop']);
    expect(desktop).not.toBeNull();
    expect(desktop!.children.length).toBeGreaterThan(0);
    for (const item of desktop!.children) {
      expect(item.type).toBe('shortcut');
    }
  });

  // A shortcut pointing at an unregistered app opens an empty window.
  it('points every desktop shortcut at a registered app', () => {
    const desktop = findFolderByPath(initialFileSystem, ['Users', 'User', 'Desktop']);
    const knownIds = new Set(standardApps.map(app => app.id));
    for (const item of desktop!.children) {
      if (item.type === 'shortcut') {
        expect(knownIds, `shortcut "${item.name}" targets an unknown app`).toContain(
          item.targetAppId,
        );
      }
    }
  });

  it('keeps utility apps off the desktop', () => {
    const desktop = findFolderByPath(initialFileSystem, ['Users', 'User', 'Desktop']);
    const utilityIds = new Set(standardApps.filter(app => app.isUtility).map(app => app.id));
    for (const item of desktop!.children) {
      if (item.type === 'shortcut') {
        expect(utilityIds).not.toContain(item.targetAppId);
      }
    }
  });
});
