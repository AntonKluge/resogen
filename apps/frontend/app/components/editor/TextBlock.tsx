import { CollaborativeEditor } from '@/app/components/editor/CollaborativeEditor';
import type * as Y from 'yjs';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type HocuspocusProvider } from '@hocuspocus/provider';
import { BaseField } from '../common/BaseField';
import { DragHandler } from '../special/DragHandler';

interface TextBlockProps {
  id: string;
  field: Y.Text;
  provider: HocuspocusProvider;
  onRemove: () => void;
}

export function TextBlock({ id, field, provider, onRemove }: TextBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative flex group">
      <DragHandler attributes={attributes} listeners={listeners} />
      <BaseField onRemove={onRemove}>
        <CollaborativeEditor field={field} provider={provider} />
      </BaseField>
    </div>
  );
}
