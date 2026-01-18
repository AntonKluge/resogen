import { useEffect, useState, useCallback, useMemo } from 'react';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { logger } from '@/app/lib/logger';

const syncUrl = process.env.NEXT_PUBLIC_SYNC_URL || 'ws://localhost:3001/sync';

export function createCollaborativeDocument(documentId: string) {
  const doc = new Y.Doc();
  const provider = new HocuspocusProvider({
    url: syncUrl,
    name: documentId,
    document: doc,
  });
  return { doc, provider };
}

export function useCollaborativeEditor(documentId: string) {
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null);
  const [isSynced, setIsSynced] = useState(false);

  useEffect(() => {
    let currentProvider: HocuspocusProvider | null = null;
    let currentDoc: Y.Doc | null = null;

    try {
      const { doc, provider } = createCollaborativeDocument(documentId);
      currentDoc = doc;
      currentProvider = provider;

      const handleSync = () => {
        if (currentDoc) {
          currentDoc.getArray('preambles-fields');
          currentDoc.getArray('operatives-fields');

          const configFields = [
            'config-title',
            'config-committee',
            'config-date',
            'config-resolution-number',
            'config-sequence-number',
            'config-resolution-year',
            'config-meeting-number',
          ];

          configFields.forEach((field) => {
            if (currentDoc) {
              currentDoc.getText(field);
            }
          });
        }
        setIsSynced(true);
      };

      const handleConnect = () => {
        // Provider is connected, but wait for sync
      };

      currentProvider.on('connect', handleConnect);
      currentProvider.on('synced', handleSync);

      setProvider(currentProvider);
      setYdoc(currentDoc);
    } catch (error) {
      logger.error('Error initializing collaborative editor', {
        error: error instanceof Error ? error.message : String(error),
        documentId,
      });
    }

    return () => {
      if (currentProvider) {
        currentProvider.destroy();
      }
      if (currentDoc) {
        currentDoc.destroy();
      }
      setIsSynced(false);
    };
  }, [documentId]);

  const getFieldText = useCallback(
    (fieldId: string) => {
      if (!ydoc || !isSynced) {
        return null;
      }
      return ydoc.getText(`field-${fieldId}`);
    },
    [ydoc, isSynced],
  );

  const getFieldsIds = useCallback(
    (type: 'preambles' | 'operatives'): Y.Array<string> | null => {
      if (!ydoc || !isSynced) {
        return null;
      }
      return ydoc.getArray(`${type}-fields`);
    },
    [ydoc, isSynced],
  );

  const getConfigText = useCallback(
    (configId: string) => {
      if (!ydoc || !isSynced) {
        return null;
      }
      return ydoc.getText(`config-${configId}`);
    },
    [ydoc, isSynced],
  );

  const addField = useCallback(
    (type: 'preambles' | 'operatives', text: string) => {
      if (!ydoc) {
        return;
      }

      const cryptoId = `${type}-${crypto.randomUUID().toString()}`;
      const fieldArray = ydoc.getArray(`${type}-fields`);
      fieldArray.push([cryptoId]);

      ydoc.getText(cryptoId).insert(0, text);
    },
    [ydoc],
  );

  const removeField = useCallback(
    (type: 'preambles' | 'operatives', index: number) => {
      if (!ydoc) {
        return;
      }
      const fieldArray = ydoc.getArray(`${type}-fields`);
      const fieldId = fieldArray.get(index) as string;
      fieldArray.delete(index);
      ydoc.getText(fieldId).delete(0, ydoc.getText(fieldId).length);
    },
    [ydoc],
  );

  const resolution = useMemo(
    () => ({
      yDoc: ydoc,
      provider: provider as HocuspocusProvider,
      getFieldsIds,
      getFieldText,
      getConfigText,
      addField,
      removeField,
    }),
    [
      ydoc,
      provider,
      getFieldsIds,
      getFieldText,
      getConfigText,
      addField,
      removeField,
    ],
  );

  return resolution;
}
