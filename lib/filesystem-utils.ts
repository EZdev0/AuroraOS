import type { Folder, File, FileSystemItem } from './aurora-types';

export const findFolderByPath = (root: Folder, path: string[]): Folder | null => {
  if (!path || path.length === 0) {
    return root;
  }

  let current: Folder | null = root;
  for (const part of path) {
    if (!current) return null;

    const nextNode: FileSystemItem | undefined = current.children.find(
      item => item.name.toLowerCase() === part.toLowerCase() && item.type === 'folder'
    );

    if (nextNode && nextNode.type === 'folder') {
      current = nextNode;
    } else {
      return null;
    }
  }
  return current;
};

/**
 * Finds a file by its path segments, e.g. ['Users', 'User', 'Documents', 'welcome.txt'].
 *
 * The input array is NOT mutated. The previous implementation called
 * `path.pop()` on the caller's array, which silently corrupted the caller's
 * path and forced every caller to pass a defensive copy.
 */
export const findFileByPath = (root: Folder, path: string[]): File | null => {
  if (!path || path.length === 0) return null;

  const fileName = path[path.length - 1];
  const folder = findFolderByPath(root, path.slice(0, -1));
  if (!folder) return null;

  const match = folder.children.find(
    item => item.type === 'file' && item.name.toLowerCase() === fileName.toLowerCase()
  );

  return match && match.type === 'file' ? match : null;
};
