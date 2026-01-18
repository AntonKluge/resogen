'use client';

import type * as Y from 'yjs';
import { type HocuspocusProvider } from '@hocuspocus/provider';
import dynamic from 'next/dynamic';

interface CollaborativeEditorProps {
  field: Y.Text;
  provider: HocuspocusProvider;
}

const QuillEditorClient = dynamic(
  async () => {
    const component = await import('./QuillEditorClient');
    return component;
  },
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-8 text-gray-500">
        Loading editor...
      </div>
    ),
  },
);

export function CollaborativeEditor({
  field,
  provider,
}: CollaborativeEditorProps) {
  return <QuillEditorClient field={field} provider={provider} />;
}
