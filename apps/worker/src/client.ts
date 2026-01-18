import WebSocket from 'ws';
import {
  type CompileResult,
  type WorkRequest,
  type ServerToWorkerMessage,
  serverToWorkerMessageSchema,
} from '@resogen/shared';
import { compileResolution } from './lib/compile';
import { type WorkerStatus, type WorkerToServerMessage } from './types/types';
import { type WorkerConfig } from './types/config';
import { logger, createJobLogger } from './lib/logger';

interface WorkerCallbacks {
  onAuthenticated?: () => void;
  onDisconnected?: () => void;
  onJobStarted?: (jobId: string) => void;
  onJobCompleted?: (jobId: string, result: CompileResult) => void;
  onJobFailed?: (jobId: string, error: string) => void;
  onError?: (error: Error) => void;
}

export class WorkerClient {
  private ws?: WebSocket;
  private workerId?: string;
  private isAuthenticated = false;
  private isProcessing = false;
  private reconnectTimer?: NodeJS.Timeout;
  private pingTimer?: NodeJS.Timeout;
  private reconnectAttempts = 0;
  private isShuttingDown = false;
  private callbacks: WorkerCallbacks = {};
  private config: WorkerConfig;

  constructor(config: WorkerConfig, callbacks: WorkerCallbacks = {}) {
    this.config = config;
    this.callbacks = callbacks;
  }

  start(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connect();

      const originalOnAuth = this.callbacks.onAuthenticated;
      this.callbacks.onAuthenticated = () => {
        originalOnAuth?.();
        resolve();
      };

      const originalOnError = this.callbacks.onError;
      this.callbacks.onError = (error) => {
        originalOnError?.(error);
        reject(error);
      };

      setTimeout(() => {
        if (!this.isAuthenticated) {
          reject(new Error('Failed to authenticate within timeout'));
        }
      }, 30000);
    });
  }

  stop(): void {
    this.isShuttingDown = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    if (this.pingTimer) {
      clearTimeout(this.pingTimer);
    }

    if (this.ws) {
      this.ws.close();
    }
  }

  getStatus(): WorkerStatus {
    return {
      workerId: this.workerId,
      isConnected: this.ws?.readyState === WebSocket.OPEN,
      isAuthenticated: this.isAuthenticated,
      isProcessing: this.isProcessing,
    };
  }

  private connect(): void {
    if (this.isShuttingDown) {
      return;
    }

    logger.info({ serverUrl: this.config.serverUrl }, 'Connecting to server');

    this.ws = new WebSocket(this.config.serverUrl);
    this.setupWebSocketHandlers();
  }

  private setupWebSocketHandlers(): void {
    if (!this.ws) {
      return;
    }

    this.ws.on('open', () => {
      logger.info('Connected to server');
      this.reconnectAttempts = 0;
      this.authenticate();
      this.startPing();
    });

    this.ws.on('message', (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        const validated = serverToWorkerMessageSchema.safeParse(parsed);

        if (!validated.success) {
          logger.warn(
            { error: validated.error.message },
            'Invalid message format from server',
          );
          return;
        }

        this.handleServerMessage(validated.data);
      } catch (error) {
        logger.error({ error }, 'Failed to parse server message');
      }
    });

    this.ws.on('close', () => {
      logger.info('Disconnected from server');
      this.isAuthenticated = false;
      this.workerId = undefined;
      this.stopPing();

      this.callbacks.onDisconnected?.();

      if (!this.isShuttingDown) {
        this.scheduleReconnect();
      }
    });

    this.ws.on('error', (error) => {
      logger.error({ error }, 'WebSocket error');
      this.callbacks.onError?.(error);
    });

    this.ws.on('ping', () => {
      this.ws?.pong();
    });
  }

  private startPing(): void {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.ping();
      }
    }, this.config.pingInterval);
  }

  private stopPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = undefined;
    }
  }

  private authenticate(): void {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      return;
    }

    logger.debug('Authenticating with server...');
    this.sendMessage({
      type: 'auth',
      apiKey: this.config.apiKey,
    });
  }

  private sendMessage(message: WorkerToServerMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  private handleServerMessage(message: ServerToWorkerMessage): void {
    switch (message.type) {
      case 'id':
        this.handleWorkerId(message.id);
        break;
      case 'success':
        this.handleAuthSuccess(message.message);
        break;
      case 'error':
        this.handleError(message.message);
        break;
      case 'work':
        this.handleWork(message);
        break;
      default: {
        // Exhaustive check: TypeScript will error if a new message type is added
        // but not handled in the switch statement
        const exhaustiveCheck: never = message;
        logger.warn(
          { type: (exhaustiveCheck as ServerToWorkerMessage).type },
          'Unknown message type from server',
        );
      }
    }
  }

  private handleWorkerId(id: string): void {
    this.workerId = id;
    logger.debug({ workerId: id }, 'Received worker ID');

    this.sendMessage({
      type: 'auth_ack',
      workerId: id,
    });
  }

  private handleAuthSuccess(message: string): void {
    logger.info({ message }, 'Authentication successful');
    this.isAuthenticated = true;

    this.callbacks.onAuthenticated?.();
  }

  private handleError(message: string): void {
    logger.error({ message }, 'Server error');
    this.callbacks.onError?.(new Error(message));

    if (this.ws) {
      this.ws.close();
    }
  }

  private async handleWork(message: WorkRequest): Promise<void> {
    const { jobId, work } = message;
    const jobLog = createJobLogger(jobId);

    jobLog.info('Received work');

    if (this.isProcessing) {
      jobLog.warn('Worker is busy, rejecting job');
      this.sendMessage({
        type: 'ack',
        jobId,
        ack: false,
      });
      return;
    }

    this.sendMessage({
      type: 'ack',
      jobId,
      ack: true,
    });

    this.isProcessing = true;
    this.callbacks.onJobStarted?.(jobId);

    try {
      jobLog.info('Processing job');
      const result = await compileResolution(work.resolutionId, work);

      jobLog.info('Job completed successfully');
      this.sendMessage({
        type: 'result',
        jobId,
        result,
      });

      this.callbacks.onJobCompleted?.(jobId, result);
    } catch (error) {
      jobLog.error({ error }, 'Job failed');
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      this.sendMessage({
        type: 'work_failed',
        jobId,
        error: errorMessage,
      });

      this.callbacks.onJobFailed?.(jobId, errorMessage);
    } finally {
      this.isProcessing = false;
    }
  }

  private scheduleReconnect(): void {
    if (
      this.isShuttingDown ||
      this.reconnectAttempts >= this.config.maxReconnectAttempts
    ) {
      if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
        logger.error('Max reconnection attempts reached');
        this.callbacks.onError?.(
          new Error('Max reconnection attempts reached'),
        );
      }
      return;
    }

    this.reconnectAttempts = this.reconnectAttempts + 1;
    logger.info(
      {
        interval: this.config.reconnectInterval,
        attempt: this.reconnectAttempts,
        maxAttempts: this.config.maxReconnectAttempts,
      },
      'Reconnecting',
    );

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, this.config.reconnectInterval);
  }
}
