import { createLogger } from '@resogen/shared';
import pinoHttp from 'pino-http';

export const logger = createLogger({ name: 'backend' });

export function createRequestLogger() {
  const isDevelopment = process.env.NODE_ENV !== 'production';

  return pinoHttp({
    logger,
    autoLogging: true,
    genReqId: (req) => {
      return (
        (req.headers['x-request-id'] as string) ||
        `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      );
    },
    customSuccessMessage: (req, res) => {
      return `${req.method} ${req.url} ${res.statusCode}`;
    },
    customErrorMessage: (req, res) => {
      return `${req.method} ${req.url} ${res.statusCode}`;
    },
    ...(isDevelopment && {
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname',
        },
      },
    }),
  });
}
