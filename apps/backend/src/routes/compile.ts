import { type Request, type Response, Router } from 'express';
import { workerManager } from '../lib/workerManager';
import { compileRequestSchema } from '@resogen/shared';
import path from 'path';
import fs from 'fs';
import { logger } from '../lib/logger';

const router = Router();

const publicFolder = path.join(process.cwd(), 'public');
logger.debug({ publicFolder }, 'Public folder initialized');

if (!fs.existsSync(publicFolder)) {
  fs.mkdirSync(publicFolder, { recursive: true });
}

// Validate filename to prevent path traversal attacks
// Only allow alphanumeric, hyphens, underscores, and .pdf extension
const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9_-]+\.pdf$/;

function sanitizeFilename(filename: string): string | null {
  if (!filename || !SAFE_FILENAME_PATTERN.test(filename)) {
    return null;
  }

  // Additional check: verify resolved path is within publicFolder
  const resolvedPath = path.resolve(publicFolder, filename);
  const normalizedPublicFolder = path.resolve(publicFolder);

  if (!resolvedPath.startsWith(normalizedPublicFolder + path.sep)) {
    return null;
  }

  return filename;
}

router.post('/', async (request: Request, response: Response) => {
  const body = compileRequestSchema.safeParse(request.body);

  if (!body.success) {
    logger.warn({ error: body.error.message }, 'Invalid compile request');
    response.status(400).json({
      success: false,
      error: body.error.message,
    });
    return;
  }

  logger.info('Compile request received');

  try {
    const result = await workerManager.submitJob(body.data);

    // Validate filename to prevent path traversal
    const safeFilename = sanitizeFilename(result.filename);
    if (!safeFilename) {
      logger.error(
        { filename: result.filename },
        'Invalid filename from worker',
      );
      response.status(400).json({
        success: false,
        error: 'Invalid filename returned from compilation',
      });
      return;
    }

    // Decode base64 PDF data to binary buffer before writing
    const pdfBuffer = Buffer.from(result.pdf, 'base64');
    fs.writeFileSync(path.join(publicFolder, safeFilename), pdfBuffer);
    logger.info({ filename: safeFilename }, 'PDF written');

    response.json({
      success: true,
    });
  } catch (error) {
    logger.error({ error }, 'Compilation failed');
    response.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Compilation failed',
    });
  }
});

export default router;
