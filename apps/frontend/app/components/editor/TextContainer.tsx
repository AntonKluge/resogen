import { TextBlock } from './TextBlock';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { BaseNamedContainer } from '../common/BaseNamedContainer';
import { type HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';

export interface Resolution {
  provider: HocuspocusProvider;
  yDoc: Y.Doc | null;
  getFieldsIds: (type: 'preambles' | 'operatives') => Y.Array<string> | null;
  getFieldText: (id: string) => Y.Text | null;
  getConfigText: (id: string) => Y.Text | null;
  addField: (type: 'preambles' | 'operatives', text: string) => void;
  removeField: (type: 'preambles' | 'operatives', index: number) => void;
}

interface TextContainerProps {
  title: string;
  type: 'preambles' | 'operatives';
  resolution: Resolution;
}

export function TextContainer({ title, type, resolution }: TextContainerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleAdd = () => {
    resolution.addField(type, '');
  };

  const handleRemove = (index: number) => {
    resolution.removeField(type, index);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const array = resolution.getFieldsIds(type);
      if (!array) {
        return;
      }

      const oldIndex = array.toArray().indexOf(active.id as string);
      const newIndex = array.toArray().indexOf(over.id as string);

      const items = array.toArray();
      const newItems = arrayMove(items, oldIndex, newIndex);

      array.delete(0, array.length);
      array.push(newItems);
    }
  };

  const fieldsArray = resolution.getFieldsIds(type);
  const items = fieldsArray?.toArray() || [];

  return (
    <BaseNamedContainer title={title} add={handleAdd} className="mb-8">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map((fieldId: string, index: number) => {
            const field = resolution.getFieldText(fieldId);
            if (!field) {
              return null;
            }
            return (
              <TextBlock
                key={fieldId}
                id={fieldId}
                field={field}
                provider={resolution.provider}
                onRemove={() => handleRemove(index)}
              />
            );
          })}
        </SortableContext>
      </DndContext>
    </BaseNamedContainer>
  );
}
