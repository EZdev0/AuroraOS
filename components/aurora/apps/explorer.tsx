'use client';
import { useAurora } from '@/context/aurora-context';
import type { FileSystemItem } from '@/lib/aurora-types';
import { findFolderByPath } from '@/lib/filesystem-utils';
import { Folder, FileText, LucideIcon, ArrowUp } from 'lucide-react';
import { useState } from 'react';

// Resolve a path into a normalized absolute path, honouring '.' and '..'.
function resolvePath(currentPath: string, target: string): string {
  const rawPath = target.startsWith('/') ? target : `${currentPath}/${target}`;
  const resolved: string[] = [];

  for (const segment of rawPath.split('/').filter(Boolean)) {
    if (segment === '.') continue;
    if (segment === '..') {
      resolved.pop();
      continue;
    }
    resolved.push(segment);
  }

  return '/' + resolved.join('/');
}

export default function ExplorerApp({ data }: { data?: { path?: string } }) {
  const { fileSystem, userSettings, appRegistry, openWindow } = useAurora();
  const [currentPath, setCurrentPath] = useState(
    resolvePath('/', data?.path || `/Users/${userSettings.username}`)
  );

  const currentFolder = findFolderByPath(
    fileSystem,
    currentPath.split('/').filter(Boolean)
  );

  const navigateTo = (path: string) => {
    setCurrentPath(resolvePath(currentPath, path));
  };

  const handleItemOpen = (item: FileSystemItem) => {
    if (item.type === 'folder') {
      navigateTo(item.name);
    } else if (item.type === 'shortcut') {
      openWindow(item.targetAppId);
    } else {
      openWindow('notepad', { filePath: resolvePath(currentPath, item.name) });
    }
  };

  const getIcon = (item: FileSystemItem) => {
    if (item.type === 'shortcut') {
      const app = appRegistry.find(a => a.id === item.targetAppId);
      const Icon = app?.icon as LucideIcon | undefined;
      return Icon ? <Icon className="w-6 h-6" /> : <FileText className="w-6 h-6" />;
    }
    if (item.type === 'folder') {
      return <Folder className="w-6 h-6 text-primary" />;
    }
    return <FileText className="w-6 h-6 text-muted-foreground" />;
  };

  const canGoUp = currentPath !== '/';
  const userRoot = `/Users/${userSettings.username}`;

  return (
    <div className="flex h-full w-full">
      {/* Sidebar */}
      <div className="w-48 bg-secondary/30 p-2 border-r border-border">
        <h2 className="font-bold p-2">Favorites</h2>
        <button onClick={() => setCurrentPath(`${userRoot}/Desktop`)} className="w-full text-left p-2 rounded hover:bg-primary/20">Desktop</button>
        <button onClick={() => setCurrentPath(`${userRoot}/Documents`)} className="w-full text-left p-2 rounded hover:bg-primary/20">Documents</button>
        <button onClick={() => setCurrentPath(`${userRoot}/Downloads`)} className="w-full text-left p-2 rounded hover:bg-primary/20">Downloads</button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Address bar */}
        <div className="flex items-center gap-2 p-2 border-b border-border">
          <button
            onClick={() => navigateTo('..')}
            disabled={!canGoUp}
            aria-label="Go up one folder"
            className="p-1 rounded hover:bg-primary/20 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <input type="text" value={currentPath} readOnly className="w-full bg-input rounded p-1 text-sm" />
        </div>

        {/* File list */}
        <div className="flex-1 p-2 overflow-y-auto">
          {currentFolder ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
              {currentFolder.children.map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 p-2 rounded hover:bg-primary/20 cursor-pointer"
                  onDoubleClick={() => handleItemOpen(item)}
                >
                  {getIcon(item)}
                  <span className="text-sm truncate">{item.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-destructive">Folder not found: {currentPath}</p>
          )}
        </div>
      </div>
    </div>
  );
}
