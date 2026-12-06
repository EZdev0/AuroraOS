'use client';
import type { FileSystemItem } from '@/lib/aurora-types';
import { useAurora } from '@/context/aurora-context';
import { Folder, FileText, LucideIcon } from 'lucide-react';
import { useRef } from 'react';

export default function AppIcon({ item }: { item: FileSystemItem }) {
  const { openWindow, appRegistry, userSettings } = useAurora();

  // Remembers which kind of pointer started the current interaction
  // ('mouse', 'touch' or 'pen'), so click and double-click can react differently.
  const lastPointerType = useRef<string>('mouse');

  // The desktop lives under the *configured* username, not a hardcoded
  // "User". With a custom account name the old literal path pointed to a
  // folder that does not exist, so Explorer and Notepad opened on nothing.
  const desktopPath = `/Users/${userSettings.username}/Desktop`;

  const handleOpen = () => {
    if (item.type === 'shortcut') {
      openWindow(item.targetAppId);
    } else if (item.type === 'folder') {
      openWindow('explorer', { path: `${desktopPath}/${item.name}` });
    } else {
      // Default handler for plain files: open them in Notepad.
      openWindow('notepad', { filePath: `${desktopPath}/${item.name}` });
    }
  };

  const isTouchLike = () =>
    lastPointerType.current === 'touch' || lastPointerType.current === 'pen';

  // Touch and pen have no practical double-click, so a single tap opens the
  // icon. The open happens on `click` (not on pointerup/touchend) so that no
  // follow-up click is delivered to the window that has just been opened.
  const handleClick = () => {
    if (isTouchLike()) handleOpen();
  };

  // A mouse keeps the familiar double-click, so a single stray click does not
  // open anything. Double-taps are ignored here because the taps already opened it.
  const handleDoubleClick = () => {
    if (!isTouchLike()) handleOpen();
  };

  const getIcon = () => {
    if (item.type === 'shortcut') {
      const app = appRegistry.find(a => a.id === item.targetAppId);
      const Icon = app?.icon as LucideIcon;
      return Icon ? <Icon className="w-10 h-10" /> : <FileText className="w-10 h-10" />;
    }
    if (item.type === 'folder') {
      return <Folder className="w-10 h-10" />;
    }
    return <FileText className="w-10 h-10" />;
  };

  const getName = () => {
    if (item.type === 'shortcut') {
      const app = appRegistry.find(a => a.id === item.targetAppId);
      return app?.name[userSettings.language] || app?.name.en || item.name;
    }
    return item.name;
  };

  return (
    <div
      className="flex flex-col items-center justify-center gap-2 w-24 h-24 p-2 rounded-lg hover:bg-primary/20 cursor-pointer transition-colors select-none text-center"
      onPointerDown={(e) => { lastPointerType.current = e.pointerType; }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleOpen()}
      role="button"
      tabIndex={0}
      aria-label={getName()}
    >
      {getIcon()}
      <span className="text-xs text-foreground break-words w-full">{getName()}</span>
    </div>
  );
}
