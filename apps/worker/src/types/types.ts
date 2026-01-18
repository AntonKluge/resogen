import { type CompileResult } from '@resogen/shared';

export interface WorkerConfig {
  serverUrl: string;
  apiKey: string;
  pingInterval?: number;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export interface WorkerStatus {
  isConnected: boolean;
  isAuthenticated: boolean;
  isProcessing: boolean;
  workerId?: string;
}

/**
 * Protocol message types sent from worker to server.
 * Note: Validation schemas are in @resogen/shared/types/WorkerProtocol
 */
export type WorkerToServerMessage =
  | { type: 'auth'; apiKey: string }
  | { type: 'auth_ack'; workerId: string }
  | { type: 'ack'; jobId: string; ack: boolean }
  | { type: 'result'; jobId: string; result: CompileResult }
  | { type: 'work_failed'; jobId: string; error: string };
