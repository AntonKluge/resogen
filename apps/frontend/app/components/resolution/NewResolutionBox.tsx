'use client';

import { Button } from '@/app/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ResolutionForm } from './ResolutionForm';

interface NewResolutionButtonProps {
  isCreating: boolean;
  onNew: (resolutionName: string, committee: string, date: Date) => void;
}

export function NewResolutionButton({
  isCreating,
  onNew,
}: NewResolutionButtonProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div>
      {!isFormOpen && (
        <Button
          onClick={() => setIsFormOpen(true)}
          className="w-1/3 mx-auto bg-black mb-8 text-white hover:bg-white hover:text-black border-2 border-black h-10 rounded-xl font-semibold flex items-center justify-center transition-colors duration-200"
        >
          <Plus className="h-5 w-5" />
          New Resolution
        </Button>
      )}

      <div
        className={`
          transition-all duration-200 ease-in-out
          ${isFormOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
        `}
      >
        {isFormOpen && <ResolutionForm isCreating={isCreating} onNew={onNew} />}
      </div>
    </div>
  );
}
