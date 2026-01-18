import type { Logger, LoggerOptions } from 'pino';

export interface LogContext {
  requestId?: string;
  jobId?: string;
  workerId?: string;
  userId?: string;
  documentId?: string;
  [key: string]: unknown;
}

export interface ResogenLoggerOptions {
  name: string;
  level?: string;
  context?: LogContext;
}

export type ResogenLogger = Logger<never>;

export { Logger, LoggerOptions };
