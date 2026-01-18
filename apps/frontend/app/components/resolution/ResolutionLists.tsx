'use client';

import { useResolutions } from '@/app/hooks/useResolutions';
import { NewResolutionButton } from './NewResolutionBox';
import { ResolutionContainer } from './ResolutionContainer';

export function ResolutionLists() {
  const {
    isCreating,
    createdResolutions,
    visitedResolutions,
    handleNew,
    handleDeleteCreated,
    handleDeleteVisited,
  } = useResolutions();

  return (
    <div className="flex flex-col w-full max-w-2xl">
      <NewResolutionButton isCreating={isCreating} onNew={handleNew} />

      <ResolutionContainer
        title="Your Resolutions"
        resolutions={createdResolutions}
        onDelete={handleDeleteCreated}
      />

      <ResolutionContainer
        title="Recently Visited"
        resolutions={visitedResolutions}
        onDelete={handleDeleteVisited}
      />
    </div>
  );
}
