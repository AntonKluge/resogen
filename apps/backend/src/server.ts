import express from 'express';
import expressWs from 'express-ws';
import { config } from './lib/config';
import { logger } from './lib/logger';

import {
  createSecurityMiddleware,
  createCorsMiddleware,
  createRateLimitMiddleware,
  createLoggingMiddleware,
  requestIdMiddleware,
  compression,
} from './lib/middlewares';

import compileRoutes from './routes/compile';
import { createSyncRoutes } from './routes/sync';
import { createWorkRoutes } from './routes/work';

function createApp() {
  const expressApp = express();
  const { app } = expressWs(expressApp);

  // Trust proxy for accurate client IPs (important for rate limiting)
  app.set('trust proxy', 1);

  app.use(createSecurityMiddleware());
  app.use(compression());
  app.use(express.json());
  app.use(requestIdMiddleware);
  app.use(createLoggingMiddleware());
  app.use('/compile', createRateLimitMiddleware());
  app.use(createCorsMiddleware());

  // Security middleware automatically skips helmet for this route to allow iframe embedding
  app.use(
    '/resolutions',
    express.static('public', {
      maxAge: '1d',
      dotfiles: 'deny',
      index: false,
    }),
  );

  app.use('/compile', compileRoutes);
  app.ws('/sync', createSyncRoutes());
  app.ws('/work', createWorkRoutes());

  return app;
}

function startServer() {
  logger.info('Starting ResOGen Backend Server...');

  const app = createApp();

  const server = app.listen(config.port, '0.0.0.0', () => {
    logger.info(
      { port: config.port, env: config.nodeEnv, database: config.database },
      `Server running on http://0.0.0.0:${config.port}`,
    );
  });

  return server;
}

if (require.main === module) {
  startServer();
}
