'use client';

import { Button } from '@/app/components/ui/button';
import { BaseNamedContainer } from '../common/BaseNamedContainer';
import { Input } from '@/app/components/ui/input';
import { commonStyles } from '@/app/styles/common';
import { Calendar } from '@/app/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/app/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { useState } from 'react';
import { COMMITTEES, getCommitteeTitle } from '@resogen/shared';

interface ResolutionFormProps {
  isCreating: boolean;
  onNew: (resolutionName: string, committee: string, date: Date) => void;
}

export function ResolutionForm({ isCreating, onNew }: ResolutionFormProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [committee, setCommittee] = useState<string>('');
  const [title, setTitle] = useState<string>('');

  const isFormValid = title.length >= 10 && date && committee !== '';

  return (
    <BaseNamedContainer title="New Resolution" className="mb-8">
      <div
        className={`${commonStyles.editorContainer} border-2 border-black rounded-lg min-h-10 relative group m-1`}
      >
        <Input
          type="text"
          placeholder="Resolution title"
          className="border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2">
        <div
          className={`${commonStyles.editorContainer} border-2 border-black rounded-lg min-h-10 relative group m-1`}
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, 'PPP') : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className={`${commonStyles.editorContainer} border-2 border-black rounded-lg p-0 w-auto`}
            >
              <Calendar
                mode="single"
                selected={date}
                onSelect={(date) => date && setDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div
          className={`${commonStyles.editorContainer} border-2 border-black rounded-lg min-h-10 relative group m-1`}
        >
          <Select value={committee} onValueChange={setCommittee}>
            <SelectTrigger className="w-full border-0 shadow-none focus:ring-0">
              <SelectValue placeholder="Choose Committee" />
            </SelectTrigger>
            <SelectContent
              className={`${commonStyles.editorContainer} border-2 border-black rounded-lg`}
            >
              {Object.entries(COMMITTEES).map(([key, title]) => (
                <SelectItem key={key} value={key}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button
        onClick={() => onNew(title, getCommitteeTitle(committee), date)}
        disabled={isCreating || !isFormValid}
        className={`${commonStyles.editorContainer} m-1 bg-black text-white border-2 hover:text-black border-black hover:bg-white font-semibold`}
      >
        {isCreating ? 'Creating...' : 'Create Resolution'}
      </Button>

      {isCreating && (
        <div className="text-sm text-muted-foreground animate-pulse text-center">
          Creating your Resolution...
        </div>
      )}
    </BaseNamedContainer>
  );
}
