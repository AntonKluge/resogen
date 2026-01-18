import pino from 'pino';
import type { ResogenLoggerOptions, ResogenLogger } from './types';

const isDevelopment = process.env.NODE_ENV !== 'production';

export function createLogger(options: ResogenLoggerOptions): ResogenLogger {
  const { name, level, context } = options;

  const baseOptions: pino.LoggerOptions = {
    name,
    level: level ?? (isDevelopment ? 'debug' : 'info'),
    ...(context && { base: context }),
  };

  if (isDevelopment) {
    return pino({
      ...baseOptions,
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname',
        },
      },
    });
  }

  return pino(baseOptions);
}
