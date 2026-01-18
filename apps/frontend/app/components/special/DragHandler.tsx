import { type DraggableAttributes } from '@dnd-kit/core';
import { type SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { IoEllipsisVertical } from 'react-icons/io5';

interface DragHandlerProps {
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
}

export function DragHandler({ attributes, listeners }: DragHandlerProps) {
  return (
    <div
      {...attributes}
      {...listeners}
      className="absolute left-0 top-1/2 -translate-x-[50%] -translate-y-1/2 cursor-grab text-black opacity-0 group-hover:opacity-100 transition-opacity"
    >
      <IoEllipsisVertical size={20} />
    </div>
  );
}
