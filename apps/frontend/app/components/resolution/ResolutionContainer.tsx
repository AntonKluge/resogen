'use client';

import { ResolutionBlock } from './ResolutionBlock';
import { BaseNamedContainer } from '../common/BaseNamedContainer';
interface ResolutionContainerProps {
  title: string;
  resolutions: Array<{ id: string; name: string }>;
  onDelete: (id: string) => void;
}

export function ResolutionContainer({
  title,
  resolutions,
  onDelete,
}: ResolutionContainerProps) {
  if (resolutions.length === 0) {
    return null;
  }

  return (
    <BaseNamedContainer title={title} className="mb-8">
      {resolutions.map(({ id, name }) => (
        <ResolutionBlock
          key={id}
          id={id}
          name={name}
          onDelete={() => onDelete(id)}
        />
      ))}
    </BaseNamedContainer>
  );
}
