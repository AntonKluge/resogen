function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Required environment variable ${key} is not set`);
  }
  return value;
}

export const config = {
  port: 3001,
  host: '0.0.0.0',
  database: process.env.BACKEND_DATABASE_PATH || 'documents.sqlite',
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
  compileTimeoutMs: parseInt(process.env.BACKEND_COMPILE_TIMEOUT_MS || '30000'),
  maxDocumentSize: parseInt(process.env.BACKEND_MAX_DOCUMENT_SIZE || '1048576'), // 1MB
  apiVersion: process.env.BACKEND_API_VERSION || 'v1',
  corsOrigins: (
    process.env.BACKEND_CORS_ORIGINS ||
    'http://localhost:3000,http://127.0.0.1:3000'
  ).split(','),
  workerApiKey: getRequiredEnv('WORKER_API_KEY'),
  jobTimeoutMs: parseInt(process.env.BACKEND_JOB_TIMEOUT_MS || '120000'),
} as const;

export type Config = typeof config;
