'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCollaborativeEditor } from '@/app/hooks/useCollaborativeEditor';
import { logger } from '@/app/lib/logger';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/app/components/ui/resizable';
import { Header } from '@/app/components/editor/Header';
import { TextContainer } from '@/app/components/editor/TextContainer';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/app/components/ui/collapsible';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { useMediaQuery } from '@/app/hooks/useMediaQuery';
import { PDFViewer } from './PDFViewer';
import {
  MEETING_NUMBER_KEY,
  RESOLUTION_NUMBER_KEY,
  SEQUENCE_NUMBER_KEY,
  TITLE_KEY,
  DATE_KEY,
  COMMITTEE_KEY,
} from '@/app/hooks/useResolutions';
import { RESOLUTION_YEAR_KEY } from '@/app/hooks/useResolutions';
import { compileCall, CompileError } from '@/app/lib/compileCall';

export default function DocumentEditor({ id }: { id: string }) {
  const router = useRouter();
  const resolution = useCollaborativeEditor(id);
  const [preambleFields, setPreambleFields] = useState<string[]>([]);
  const [operativeFields, setOperativeFields] = useState<string[]>([]);
  const [title, setTitle] = useState<string>('');
  const [isCollapsibleOpen, setIsCollapsibleOpen] = useState(false);
  const [compileError, setCompileError] = useState<string | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    if (!resolution.yDoc) {
      return;
    }

    const preambleArray = resolution.getFieldsIds('preambles');
    const operativeArray = resolution.getFieldsIds('operatives');

    if (!preambleArray || !operativeArray) {
      return;
    }

    setTitle(resolution.getConfigText(TITLE_KEY)?.toString() || 'Not found');

    const updateFields = () => {
      setPreambleFields(preambleArray.toArray());
      setOperativeFields(operativeArray.toArray());
      setTitle(resolution.getConfigText(TITLE_KEY)?.toString() || 'Not found');
    };

    updateFields();
    preambleArray.observe(updateFields);
    operativeArray.observe(updateFields);
    resolution.getConfigText(TITLE_KEY)?.observe(updateFields);

    return () => {
      preambleArray.unobserve(updateFields);
      operativeArray.unobserve(updateFields);
      resolution.getConfigText(TITLE_KEY)?.unobserve(updateFields);
    };
  }, [resolution]);

  const handleNew = () => {
    router.push('/');
  };

  const handleRecompile = async () => {
    // Clear previous error
    setCompileError(null);

    const preambleTexts = preambleFields.map((fieldId) => {
      const textType = resolution.getFieldText(fieldId);
      return textType ? textType.toString() : '';
    });
    const operativeTexts = operativeFields.map((fieldId) => {
      const textType = resolution.getFieldText(fieldId);
      return textType ? textType.toString() : '';
    });
    const config = {
      resolutionName: title,
      committee: resolution.getConfigText(COMMITTEE_KEY)?.toString() || '',
      date: resolution.getConfigText(DATE_KEY)?.toString() || '',
      resolutionNumber:
        resolution.getConfigText(RESOLUTION_NUMBER_KEY)?.toString() || '',
      sequenceNumber:
        resolution.getConfigText(SEQUENCE_NUMBER_KEY)?.toString() || '',
      resolutionYear:
        resolution.getConfigText(RESOLUTION_YEAR_KEY)?.toString() || '',
      meetingNumber:
        resolution.getConfigText(MEETING_NUMBER_KEY)?.toString() || '',
    };

    try {
      logger.info('Compiling resolution', { documentId: id });
      const result = await compileCall(
        id,
        config,
        preambleTexts,
        operativeTexts,
      );
      logger.info('Compilation completed', { documentId: id, success: result });

      // Refresh the iframe by adding a cache-busting parameter
      const iframe = document.querySelector('iframe') as HTMLIFrameElement;
      if (iframe) {
        const currentSrc = iframe.src;
        const url = new URL(currentSrc);
        url.searchParams.set('_t', Date.now().toString());
        iframe.src = url.toString();
      }
    } catch (error) {
      const errorMessage =
        error instanceof CompileError
          ? error.message
          : 'An unexpected error occurred during compilation';
      logger.error('Compilation failed', { documentId: id, error });
      setCompileError(errorMessage);
    }
  };

  if (!id) {
    return <div className="container mx-auto p-4">No document ID provided</div>;
  }

  return (
    <div className="h-screen flex flex-col">
      <Header
        onNew={handleNew}
        onRecompile={handleRecompile}
        title={title}
        error={compileError}
        onClearError={() => setCompileError(null)}
      />
      <div className="flex-1 relative">
        {isMobile ? (
          <div className="flex flex-col h-full">
            <Collapsible
              open={isCollapsibleOpen}
              onOpenChange={setIsCollapsibleOpen}
              className="w-full"
            >
              <div className="border-b border-gray-200 p-2">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full flex items-center justify-between p-2"
                  >
                    <span>PDF Preview</span>
                    {isCollapsibleOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="p-4">
                <PDFViewer id={id} />
              </CollapsibleContent>
            </Collapsible>
            <div className="flex-1 overflow-y-auto p-2">
              <TextContainer
                title="Preambles"
                type="preambles"
                resolution={resolution}
              />
              <TextContainer
                title="Operatives"
                type="operatives"
                resolution={resolution}
              />
            </div>
          </div>
        ) : (
          <ResizablePanelGroup
            direction="horizontal"
            id="document-layout"
            style={{ position: 'absolute', inset: 0 }}
          >
            <ResizablePanel defaultSize={50} minSize={30} key="editor-panel">
              <div className="h-full overflow-y-auto">
                <TextContainer
                  title="Preambles"
                  type="preambles"
                  resolution={resolution}
                />
                <TextContainer
                  title="Operatives"
                  type="operatives"
                  resolution={resolution}
                />
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle className="bg-black w-0.5" />
            <ResizablePanel defaultSize={50} minSize={40}>
              <div className="h-full pb-3 pt-4 pr-2 pl-2">
                <PDFViewer id={id} />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
