'use client';

import Link from 'next/link';
import { BaseField } from '../common/BaseField';

interface ResolutionBlockProps {
  id: string;
  name: string;
  onDelete: () => void;
}

export function ResolutionBlock({ id, name, onDelete }: ResolutionBlockProps) {
  return (
    <BaseField onRemove={onDelete}>
      <Link
        href={`/edit/${id}`}
        className="w-full flex pl-2 items-center font-size-14 font-semibold h-9"
      >
        {name}
      </Link>
    </BaseField>
  );
}
