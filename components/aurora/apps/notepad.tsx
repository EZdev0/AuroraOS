'use client';
import { useAurora } from '@/context/aurora-context';
import { useState, useEffect } from 'react';
import { findFileByPath } from '@/lib/filesystem-utils';

export default function NotepadApp({ data }: { data?: { filePath?: string } }) {
  const { fileSystem } = useAurora();
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!data?.filePath) {
      setContent('');
      return;
    }

    // Resolve the file from the in-memory file system and load its content.
    // findFileByPath mutates the array it receives, so pass a fresh copy.
    const pathParts = data.filePath.replace(/^\//, '').split('/').filter(Boolean);
    const file = findFileByPath(fileSystem, [...pathParts]);

    if (file && file.type === 'file') {
      setContent(file.content);
    } else {
      setContent(`File not found: ${data.filePath}`);
    }
  }, [data, fileSystem]);

  return (
    <textarea
      className="w-full h-full bg-background text-foreground p-2 resize-none border-none outline-none font-code"
      value={content}
      onChange={(e) => setContent(e.target.value)}
    />
  );
}
