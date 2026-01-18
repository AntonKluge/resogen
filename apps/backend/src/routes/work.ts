import type WebSocket from 'ws';
import { workerManager } from '../lib/workerManager';
import { logger } from '../lib/logger';

export function createWorkRoutes() {
  const handleConnection = (websocket: WebSocket) => {
    logger.debug('New worker WebSocket connection');
    workerManager.addWorker(websocket);
  };

  return handleConnection;
}
