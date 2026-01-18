import { WorkerClient } from './client';
import { type CompileResult } from '@resogen/shared';
import dotenv from 'dotenv';
import { logger } from './lib/logger';

dotenv.config();

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Required environment variable ${key} is not set. ` +
        'Please set it before starting the worker.',
    );
  }
  return value;
}

const main = async (): Promise<void> => {
  logger.info('Starting worker...');

  const config = {
    serverUrl: process.env.WORKER_SERVER_URL || 'ws://localhost:3001/work',
    apiKey: getRequiredEnv('WORKER_API_KEY'),
    pingInterval: parseInt(process.env.WORKER_PING_INTERVAL || '10000'),
    reconnectInterval: parseInt(
      process.env.WORKER_RECONNECT_INTERVAL || '5000',
    ),
    maxReconnectAttempts: parseInt(
      process.env.WORKER_MAX_RECONNECT_ATTEMPTS || '10',
    ),
  };

  logger.info(
    {
      serverUrl: config.serverUrl,
      pingInterval: config.pingInterval,
      reconnectInterval: config.reconnectInterval,
      maxReconnectAttempts: config.maxReconnectAttempts,
    },
    'Worker configuration loaded',
  );

  let shouldExit = false;

  const worker = new WorkerClient(config, {
    onAuthenticated: () => {
      const status = worker.getStatus();
      logger.info({ workerId: status.workerId }, 'Worker authenticated');
    },
    onDisconnected: () => {
      logger.info('Worker disconnected from server');
    },
    onJobStarted: (jobId: string) => {
      logger.info({ jobId }, 'Started processing job');
    },
    onJobCompleted: (jobId: string, result: CompileResult) => {
      logger.info({ jobId, size: result.size }, 'Completed job');
    },
    onJobFailed: (jobId: string, error: string) => {
      logger.error({ jobId, error }, 'Job failed');
    },
    onError: (error: Error) => {
      logger.error({ error: error.message }, 'Worker error');
    },
  });

  const shutdown = () => {
    if (shouldExit) {
      return;
    }
    shouldExit = true;
    logger.info('Shutting down gracefully...');
    worker.stop();
    setTimeout(() => {
      logger.info('Worker stopped');
      process.exit(0);
    }, 1000);
  };

  process.on('SIGINT', () => {
    logger.info('Received SIGINT');
    shutdown();
  });

  process.on('SIGTERM', () => {
    logger.info('Received SIGTERM');
    shutdown();
  });

  try {
    await worker.start();
    logger.info('Worker started successfully and is ready to process jobs');

    const statusInterval = setInterval(() => {
      if (shouldExit) {
        clearInterval(statusInterval);
        return;
      }

      const status = worker.getStatus();
      if (status.isConnected && status.isAuthenticated) {
        logger.debug(
          { isProcessing: status.isProcessing },
          'Worker status: Connected, Authenticated',
        );
      }
    }, 60000); // Log status every minute
  } catch (error) {
    logger.error({ error }, 'Failed to start worker');
    process.exit(1);
  }
};

main().catch((error) => {
  logger.error({ error }, 'Worker crashed');
  process.exit(1);
});
