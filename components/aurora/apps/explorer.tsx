'use client';
import { useAurora } from '@/context/aurora-context';
import type { FileSystemItem } from '@/lib/aurora-types';
import { findFolderByPath } from '@/lib/filesystem-utils';
import { Folder, FileText, LucideIcon } from 'lucide-react';
import { useState } from 'react';

// Resolve a path into normalized segments, honouring '.' and '..'.
function resolvePath(currentPath: string, target: string): string {
  const rawPath = target.startsWith('/') ? target : `${currentPath}/${target}`;
  const segments = rawPath.split('/').filter(Boolean);
  const resolved: string[] = [];

  for (const segment of segments) {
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
  const [currentPath, setCurrentPath] = useState(data?.path || `/Users/${userSettings.username}`);

  const currentFolder = findFolderByPath(fileSystem, currentPath.replace(/^\//, '').split('/').filter(Boolean));

  const navigateTo = (path: string) => {
    setCurrentPath(resolvePath(currentPath, path));
  };

  const handleItemOpen = (item: FileSystemItem) => {
    const fullPath = `${currentPath}/${item.name}`;
    if (item.type === 'folder') {
      navigateTo(fullPath);
    } else if (item.type === 'shortcut') {
      openWindow(item.targetAppId);
    } else {
      openWindow('notepad', { filePath: resolvePath(currentPath, item.name) });
    }
  };

  const getIcon = (item: FileSystemItem) => {
    if (item.type === 'shortcut') {
      const app = appRegistry.find(a => a.id === item.targetAppId);
      const Icon = app?.icon as LucideIcon;
      return Icon ? <Icon className="w-6 h-6" /> : <FileText className="w-6 h-6" />;
    }
    if (item.type === 'folder') {
      return <Folder className="w-6 h-6" />;
    }
    return <FileText className="w-6 h-6" />;
  };

  const canGoUp = currentPath !== '/' && currentPath !== '';

  return (
    <div className="flex flex-col h-full bg-background text-foreground">
      <div className="flex items-center gap-2 p-2 border-b border-border">
        <button
          onClick={() => navigateTo('..')}
          disabled={!canGoUp}
          className="px-2 py-1 rounded hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Go up one folder"
        >
          &uarr;
        </button>
        <span className="font-code text-sm text-muted-foreground truncate">{currentPath || '/'}</span>
      </div>
      <div className="flex-1 overflow-auto p-2">
        {currentFolder ? (
          <ul className="grid grid-cols-1 gap-1">
            {currentFolder.children.map((item) => (
              <li key={item.id}>
                <button
                  onDoubleClick={() => handleItemOpen(item)}
                  className="flex items-center gap-2 w-full text-left p-2 rounded hover:bg-white/10"
                >
                  <span className="text-primary">{getIcon(item)}</span>
                  <span className="text-sm break-all">{item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-destructive">This folder could not be found.</p>
        )}
      </div>
    </div>
  );
}
