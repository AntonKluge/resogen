import path from 'path';
import { type CompileRequest } from '@resogen/shared';
import { writeToLatexFiles } from './latex';
import { setupTemplate } from './template';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs-extra';
import { logger } from './logger';

const execFileAsync = promisify(execFile);
const dataPath = path.join(process.cwd(), '..', '..', 'data');
logger.debug({ dataPath }, 'Data path initialized');

// Regex to validate resolution IDs: alphanumeric, hyphens, and underscores only
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function validateResolutionId(resolutionId: string): void {
  if (!resolutionId || !SAFE_ID_PATTERN.test(resolutionId)) {
    throw new Error(
      `Invalid resolution ID: ${resolutionId}. ` +
        'ID must contain only alphanumeric characters, hyphens, and underscores.',
    );
  }

  // Additional check: ensure no path traversal attempts
  const normalizedPath = path.normalize(path.join(dataPath, resolutionId));
  if (!normalizedPath.startsWith(path.normalize(dataPath) + path.sep)) {
    throw new Error('Invalid resolution ID: path traversal attempt detected.');
  }
}

export async function compileResolution(
  resolutionId: string,
  resolution: CompileRequest,
) {
  validateResolutionId(resolutionId);
  logger.info({ resolutionId }, 'Compiling resolution');
  const localPath = path.join(dataPath, resolutionId);
  await setupTemplate(localPath);
  writeToLatexFiles(resolution, localPath);
  return compileLocally(resolutionId);
}

const COMPILE_TIMEOUT_MS = 60000; // 60 seconds

async function compileLocally(resolutionId: string) {
  validateResolutionId(resolutionId);
  const localPath = path.join(dataPath, resolutionId);
  const buildScriptPath = path.join(localPath, 'build.sh');

  // Verify build.sh exists before executing
  if (!fs.existsSync(buildScriptPath)) {
    throw new Error(`Build script not found at ${buildScriptPath}`);
  }

  // Use execFile with cwd option instead of shell cd to prevent command injection
  const { stderr } = await execFileAsync('./build.sh', [], {
    cwd: localPath,
    timeout: COMPILE_TIMEOUT_MS,
  });
  if (stderr) {
    throw new Error(stderr);
  }
  const pdfPath = path.join(localPath, 'main.pdf');

  const pdfBuffer = fs.readFileSync(pdfPath);
  const pdfBase64 = pdfBuffer.toString('base64');
  const size = pdfBuffer.length;
  return { pdf: pdfBase64, size, filename: `${resolutionId}.pdf` };
}
