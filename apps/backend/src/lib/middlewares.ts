import { type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'crypto';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { createRequestLogger } from './logger';

export function createSecurityMiddleware() {
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip helmet for /resolutions route to allow iframe embedding
    if (req.path.startsWith('/resolutions')) {
      return next();
    }

    return helmet({
      crossOriginEmbedderPolicy: false, // Needed for WebSocket connections
      frameguard: { action: 'deny' },
    })(req, res, next);
  };
}

export function createCorsMiddleware() {
  return cors({
    origin: config.corsOrigins,
    credentials: true,
    optionsSuccessStatus: 200,
  });
}

export function createRateLimitMiddleware() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: {
      success: false,
      error: {
        type: 'rate_limit_error',
        message: 'Too many requests from this IP, please try again later.',
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
}

export function createLoggingMiddleware() {
  return createRequestLogger();
}

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = req.headers['x-request-id'] || `req_${randomUUID()}`;
  req.headers['x-request-id'] = requestId as string;
  res.setHeader('X-Request-ID', requestId);
  next();
}

export { compression };
