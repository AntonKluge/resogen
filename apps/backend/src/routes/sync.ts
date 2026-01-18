import { Hocuspocus } from '@hocuspocus/server';
import { Logger } from '@hocuspocus/extension-logger';
import { SQLite } from '@hocuspocus/extension-sqlite';
import type WebSocket from 'ws';
import { type IncomingMessage } from 'http';

import { config } from '../lib/config';
import { logger } from '../lib/logger';

export function createSyncRoutes() {
  const hocuspocus = new Hocuspocus({
    debounce: 2000,
    maxDebounce: 10000,
    extensions: [
      new Logger(),
      new SQLite({
        database: config.database,
      }),
    ],
  });

  const handleConnection = (websocket: WebSocket, request: IncomingMessage) => {
    logger.debug('New sync WebSocket connection');
    hocuspocus.handleConnection(websocket, request);
  };

  return handleConnection;
}
