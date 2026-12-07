'use client';

import { useAurora } from "@/context/aurora-context";
import { WindowInstance } from "@/lib/aurora-types";
import { X, Minimize, Maximize, LucideIcon } from "lucide-react";
import React, { useRef } from "react";

type AppWindowProps = WindowInstance;

export default function AppWindow(props: AppWindowProps) {
  const {
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    focusWindow,
    moveWindow,
    appRegistry,
    userSettings,
  } = useAurora();
  const app = appRegistry.find(a => a.id === props.appId);

  const headerRef = useRef<HTMLDivElement>(null);

  // Offset between the pointer and the window origin, captured on pointer down.
  // `null` means no drag is currently in progress.
  const dragOffset = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only the primary button / primary touch point starts a drag.
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;

    // The window controls live inside the header; pressing them must not drag.
    if ((e.target as HTMLElement).closest('button')) return;

    focusWindow(props.id);

    if (props.isMaximized) return;

    dragOffset.current = {
      x: e.clientX - props.position.x,
      y: e.clientY - props.position.y,
    };

    // Keep receiving pointer events even if the pointer leaves the header.
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const offset = dragOffset.current;
    if (!offset) return;

    // moveWindow clamps the position so the window stays reachable.
    moveWindow(props.id, {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    dragOffset.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (!app) {
    return null;
  }

  const Icon = app.icon as LucideIcon;
  const AppComponent = app.component;
  const title = app.name[userSettings.language] || app.name.en;

  return (
    <div
      className="absolute bg-card/80 backdrop-blur-lg border border-border/50 rounded-lg shadow-2xl flex flex-col"
      style={{
        top: props.position.y,
        left: props.position.x,
        width: props.isMaximized ? '100%' : props.size.width,
        height: props.isMaximized ? 'calc(100% - 3.5rem)' : props.size.height,
        zIndex: props.zIndex,
        transition: props.isMaximized ? 'top 0.2s ease-out, left 0.2s ease-out, width 0.2s ease-out, height 0.2s ease-out' : 'none',
      }}
      onPointerDown={() => focusWindow(props.id)}
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="flex items-center justify-between h-10 px-2 border-b border-border/50 flex-shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-primary flex-shrink-0" />}
          <span className="text-sm font-medium truncate">{title}</span>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button type="button" aria-label="Minimize" onClick={() => minimizeWindow(props.id)} className="p-1 rounded hover:bg-white/10"><Minimize className="w-4 h-4" /></button>
          <button type="button" aria-label="Maximize" onClick={() => maximizeWindow(props.id)} className="p-1 rounded hover:bg-white/10"><Maximize className="w-4 h-4" /></button>
          <button type="button" aria-label="Close" onClick={() => closeWindow(props.id)} className="p-1 rounded hover:bg-destructive/50"><X className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-grow overflow-auto">
        <AppComponent windowId={props.id} closeWindow={() => closeWindow(props.id)} data={props.data} />
      </div>
    </div>
  );
}
