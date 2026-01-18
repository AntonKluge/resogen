import { z } from 'zod';
import { compileRequestSchema } from './CompileRequest';
import { compileResultSchema } from './CompileResult';

/**
 * Zod schemas for WebSocket protocol messages between server and worker.
 * Used for runtime validation of incoming messages.
 */

// Worker -> Server messages
const authMessageSchema = z.object({
  type: z.literal('auth'),
  apiKey: z.string().min(1).max(256),
});

const authAckMessageSchema = z.object({
  type: z.literal('auth_ack'),
  workerId: z.string().uuid(),
});

const ackMessageSchema = z.object({
  type: z.literal('ack'),
  jobId: z.string().uuid(),
  ack: z.boolean(),
});

const resultMessageSchema = z.object({
  type: z.literal('result'),
  jobId: z.string().uuid(),
  result: compileResultSchema,
});

const workFailedMessageSchema = z.object({
  type: z.literal('work_failed'),
  jobId: z.string().uuid(),
  error: z.string().max(1000),
});

export const workerToServerMessageSchema = z.discriminatedUnion('type', [
  authMessageSchema,
  authAckMessageSchema,
  ackMessageSchema,
  resultMessageSchema,
  workFailedMessageSchema,
]);

export type WorkerToServerMessage = z.infer<typeof workerToServerMessageSchema>;

// Server -> Worker messages
const idMessageSchema = z.object({
  type: z.literal('id'),
  id: z.string().uuid(),
});

const successMessageSchema = z.object({
  type: z.literal('success'),
  message: z.string().max(500),
});

const errorMessageSchema = z.object({
  type: z.literal('error'),
  message: z.string().max(500),
});

const workMessageSchema = z.object({
  type: z.literal('work'),
  jobId: z.string().uuid(),
  work: compileRequestSchema,
});

export const serverToWorkerMessageSchema = z.discriminatedUnion('type', [
  idMessageSchema,
  successMessageSchema,
  errorMessageSchema,
  workMessageSchema,
]);

export type ServerToWorkerMessage = z.infer<typeof serverToWorkerMessageSchema>;
