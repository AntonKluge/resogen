import type WebSocket from 'ws';
import { randomUUID, timingSafeEqual } from 'crypto';
import { EventEmitter } from 'events';
import {
  type CompileRequest,
  type CompileResult,
  type WorkerToServerMessage,
  workerToServerMessageSchema,
} from '@resogen/shared';
import { logger } from './logger';
import { config } from './config';

/**
 * COMPILE WORKER PROTOCOL
 * 
 * Authentication:
 * 1. Worker sends a message to the server, asking to connect as a worker, with its API_KEY
 * 2. Server validates the API_KEY and sends back a message with the worker's ID
 * 3. The worker acknowledges the message by sending a message back with its ID
 * 
 * Communication:
 * 1. By default the worker is idle, he will wait for a message from the server and send a ping every 10 seconds
 * that he is still alive.
 * 2. The server will send a message to the worker, asking to compile a document.
 * 3. The worker confirms instantly if it can compile the document with an ack message.
 * 4. If something goes wrong, the worker will send a message to the server with the error.
 * 5. If compilation is successful, the worker will send a message to the server with the result.

 */

interface Worker {
  id: string;
  ws: WebSocket;
  isCompiling: boolean;
  lastPing: Date;
  isAuthenticated: boolean;
  currentJobId?: string;
}

interface Job {
  id: string;
  work: CompileRequest;
  resolve: (result: CompileResult) => void;
  reject: (error: Error) => void;
  createdAt: Date;
  timeoutId?: NodeJS.Timeout;
}

class WorkerManager extends EventEmitter {
  private workers: Map<string, Worker> = new Map();
  private jobs: Map<string, Job> = new Map();
  private jobQueue: string[] = [];

  addWorker(ws: WebSocket): void {
    const worker: Worker = {
      ws,
      isCompiling: false,
      id: randomUUID(),
      lastPing: new Date(),
      isAuthenticated: false,
    };

    this.initProtocol(worker);
    this.workers.set(worker.id, worker);

    this.emit('workerAdded', worker.id);
  }

  submitJob(work: CompileRequest): Promise<CompileResult> {
    return new Promise((resolve, reject) => {
      const jobId = randomUUID();
      const job: Job = {
        id: jobId,
        work,
        resolve,
        reject,
        createdAt: new Date(),
      };

      this.jobs.set(jobId, job);
      this.jobQueue.push(jobId);

      this.emit('jobSubmitted', jobId);
      this.processQueue();
    });
  }

  private processQueue(): void {
    while (this.jobQueue.length > 0) {
      const availableWorker = this.getNextAvailableWorker();
      if (!availableWorker) {
        break;
      }

      const jobId = this.jobQueue.shift();
      if (!jobId) {
        break;
      }
      const job = this.jobs.get(jobId);
      if (!job) {
        continue;
      }

      this.assignJobToWorker(job, availableWorker);
    }
  }

  private getNextAvailableWorker(): Worker | null {
    for (const worker of this.workers.values()) {
      if (worker.isAuthenticated && !worker.isCompiling) {
        return worker;
      }
    }
    return null;
  }

  private assignJobToWorker(job: Job, worker: Worker): void {
    worker.isCompiling = true;
    worker.currentJobId = job.id;

    // Set job timeout
    job.timeoutId = setTimeout(() => {
      logger.warn({ jobId: job.id }, 'Job timed out');
      this.failJob(job.id, 'Job timed out', worker);
      this.processQueue();
    }, config.jobTimeoutMs);

    worker.ws.send(
      JSON.stringify({
        type: 'work',
        jobId: job.id,
        work: job.work,
      }),
    );

    this.emit('jobAssigned', job.id, worker.id);
  }

  private completeJob(jobId: string, result: CompileResult): void {
    const job = this.jobs.get(jobId);
    if (!job) {
      return;
    }

    // Clear timeout when job completes
    if (job.timeoutId) {
      clearTimeout(job.timeoutId);
    }

    this.jobs.delete(jobId);
    job.resolve(result);
    this.emit('jobCompleted', jobId);
  }

  private failJob(jobId: string, error: string, worker: Worker): void {
    const job = this.jobs.get(jobId);
    if (!job) {
      return;
    }

    // Clear timeout when job fails
    if (job.timeoutId) {
      clearTimeout(job.timeoutId);
    }

    worker.isCompiling = false;
    worker.currentJobId = undefined;

    this.jobs.delete(jobId);
    job.reject(new Error(`Job ${jobId} failed: ${error}`));
    this.emit('jobFailed', jobId, error);
  }

  private initProtocol(worker: Worker): void {
    worker.ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        const validated = workerToServerMessageSchema.safeParse(data);

        if (!validated.success) {
          logger.warn(
            { error: validated.error.message, workerId: worker.id },
            'Invalid message format from worker',
          );
          worker.ws.send(
            JSON.stringify({
              type: 'error',
              message: 'Invalid message format',
            }),
          );
          return;
        }

        this.handleWorkerMessage(worker, validated.data);
      } catch (error) {
        logger.error(
          { error, workerId: worker.id },
          'Failed to parse message from worker',
        );
        worker.ws.close();
      }
    });

    worker.ws.on('close', () => {
      this.removeWorker(worker);
    });

    worker.ws.on('error', (error) => {
      logger.error({ error, workerId: worker.id }, 'Worker error');
      this.removeWorker(worker);
    });

    worker.ws.on('pong', () => {
      worker.lastPing = new Date();
    });

    worker.ws.on('ping', () => {
      worker.lastPing = new Date();
      worker.ws.pong();
    });
  }

  private handleWorkerMessage(
    worker: Worker,
    data: WorkerToServerMessage,
  ): void {
    switch (data.type) {
      case 'auth':
        this.authWorker(worker, data.apiKey);
        break;
      case 'auth_ack':
        this.acceptWorker(worker, data.workerId);
        break;
      case 'ack':
        this.ackWork(worker, data.jobId, data.ack);
        break;
      case 'result':
        this.handleResult(worker, data.jobId, data.result);
        break;
      case 'work_failed':
        this.handleWorkFailed(worker, data.jobId, data.error);
        break;
      default:
        logger.warn(
          { workerId: worker.id },
          'Unknown message type from worker',
        );
    }
  }

  private authWorker(worker: Worker, apiKey: string): void {
    const expectedKey = Buffer.from(config.workerApiKey);
    const providedKey = Buffer.from(apiKey);

    // Use timing-safe comparison to prevent timing attacks
    const isValid =
      expectedKey.length === providedKey.length &&
      timingSafeEqual(expectedKey, providedKey);

    if (!isValid) {
      worker.ws.send(
        JSON.stringify({ type: 'error', message: 'Invalid API key' }),
      );
      worker.ws.close();
      return;
    }

    worker.ws.send(JSON.stringify({ type: 'id', id: worker.id }));
  }

  private acceptWorker(worker: Worker, workerId: string): void {
    if (worker.isAuthenticated) {
      worker.ws.send(
        JSON.stringify({
          type: 'error',
          message: 'Worker already authenticated',
        }),
      );
      worker.ws.close();
      return;
    }

    if (worker.id !== workerId) {
      worker.ws.send(
        JSON.stringify({ type: 'error', message: 'Worker ID mismatch' }),
      );
      worker.ws.close();
      return;
    }

    worker.isAuthenticated = true;
    worker.ws.send(
      JSON.stringify({ type: 'success', message: 'Worker authenticated' }),
    );

    this.emit('workerAuthenticated', worker.id);
    this.processQueue();
    logger.info({ workerId: worker.id }, 'Worker authenticated');
  }

  private ackWork(worker: Worker, jobId: string, ack: boolean): void {
    if (!worker.isAuthenticated) {
      worker.ws.send(
        JSON.stringify({ type: 'error', message: 'Worker not authenticated' }),
      );
      return;
    }

    if (!ack) {
      // Worker rejected the job, fail it immediately
      worker.isCompiling = false;
      worker.currentJobId = undefined;

      const job = this.jobs.get(jobId);
      if (job) {
        this.jobs.delete(jobId);
        job.reject(new Error('Worker rejected the job'));
        this.emit('jobFailed', jobId, 'worker_rejected');
      }
    }
  }

  private handleResult(
    worker: Worker,
    jobId: string,
    result: CompileResult,
  ): void {
    if (!worker.isAuthenticated) {
      worker.ws.send(
        JSON.stringify({ type: 'error', message: 'Worker not authenticated' }),
      );
      return;
    }

    worker.isCompiling = false;
    worker.currentJobId = undefined;

    this.completeJob(jobId, result);
    this.processQueue();
  }

  private handleWorkFailed(worker: Worker, jobId: string, error: string): void {
    if (!worker.isAuthenticated) {
      worker.ws.send(
        JSON.stringify({ type: 'error', message: 'Worker not authenticated' }),
      );
      return;
    }

    this.failJob(jobId, error, worker);
    this.processQueue();
  }

  private removeWorker(worker: Worker): void {
    this.workers.delete(worker.id);

    if (worker.currentJobId) {
      const job = this.jobs.get(worker.currentJobId);
      if (job) {
        this.jobs.delete(worker.currentJobId);
        job.reject(new Error(`Worker disconnected`));
        this.emit('jobFailed', worker.currentJobId, 'worker_disconnected');
      }
    }

    this.emit('workerRemoved', worker.id);
    this.processQueue();
  }
}

export const workerManager = new WorkerManager();
