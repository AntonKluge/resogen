import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/app/components/ui/menubar';
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSyncAlt } from '@fortawesome/free-solid-svg-icons';
import { BaseContainer } from '../common/BaseContainer';

export function Header({
  onNew,
  onRecompile,
  title,
  error,
  onClearError,
}: {
  onNew: () => void;
  onRecompile: () => void;
  title: string;
  error?: string | null;
  onClearError?: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      await onRecompile();
    } catch (err) {
      // Error is handled by parent component via callback
      console.error('Recompile failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <BaseContainer>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarSub>
                <MenubarSubTrigger>New</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={onNew}>Resolution</MenubarItem>
                  <MenubarItem onClick={onNew}>Working Paper</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSub>
                <MenubarSubTrigger>Add</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Preamble</MenubarItem>
                  <MenubarItem>Operative</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem>Duplicate</MenubarItem>
              <MenubarSeparator />
              <MenubarItem>Save</MenubarItem>
              <MenubarItem>Save As</MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <div className="flex-grow" />

          <h3 className="text-xl font-bold">{title}</h3>

          <div className="flex-grow" />

          <MenubarMenu>
            <MenubarTrigger
              id="refresh-button"
              onClick={handleRefresh}
              disabled={loading}
              className={`${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Refresh
              <FontAwesomeIcon
                className="ml-2"
                icon={faSyncAlt}
                spin={loading}
              />
            </MenubarTrigger>
          </MenubarMenu>
        </Menubar>
      </BaseContainer>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 flex items-center justify-between">
          <span>{error}</span>
          {onClearError && (
            <button
              onClick={onClearError}
              className="text-red-700 hover:text-red-900 font-bold ml-4"
            >
              Dismiss
            </button>
          )}
        </div>
      )}
    </div>
  );
}
