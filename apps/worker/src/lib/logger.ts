import { createLogger, type ResogenLogger } from '@resogen/shared';

export const logger = createLogger({ name: 'worker' });

export function createJobLogger(jobId: string): ResogenLogger {
  return logger.child({ jobId });
}
