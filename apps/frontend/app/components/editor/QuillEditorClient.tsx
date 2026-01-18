'use client';

import { useRef, useEffect, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { QuillBinding } from 'y-quill';
import type * as Y from 'yjs';
import { type HocuspocusProvider } from '@hocuspocus/provider';
import QuillCursors from 'quill-cursors';

Quill.register('modules/cursors', QuillCursors);

interface QuillEditorClientProps {
  field: Y.Text | null;
  provider: HocuspocusProvider;
}

export default function QuillEditorClient({
  field,
  provider,
}: QuillEditorClientProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [quill, setQuill] = useState<Quill | null>(null);

  useEffect(() => {
    if (editorRef.current && !quill) {
      const q = new Quill(editorRef.current, {
        theme: 'snow',
        modules: {
          toolbar: false,
          cursors: {
            hideDelayMs: 1000,
            hideSpeedMs: 500,
            selectionChangeSource: null,
            transformOnTextChange: true,
          },
        },
      });

      provider.awareness?.setLocalStateField('user', {
        name: `User ${Math.random()}`,
        color: 'blue',
      });

      setQuill(q);
    }

    if (quill && field) {
      const binding = new QuillBinding(
        field,
        quill,
        provider.awareness || undefined,
      );

      return () => {
        binding.destroy();
      };
    }
  }, [quill, field, provider]);

  if (!field) {
    return (
      <div className="flex items-center justify-center h-8 text-gray-400 text-sm">
        Initializing...
      </div>
    );
  }

  return (
    <div>
      <style jsx>{`
        :global(.ql-container) {
          border: none !important;
          border-radius: 0.5rem !important;
          background: transparent !important;
          font-family: inherit !important;
          font-size: 0.9rem !important;
          margin: 0 !important;
          padding: 0 !important;
        }

        :global(.ql-cursor-flag) {
          padding-bottom: 0 !important;
          margin-top: 7px !important;
        }
      `}</style>
      <div ref={editorRef} />
    </div>
  );
}
