import fs from 'fs-extra';
import path from 'path';
import { logger } from './logger';

const localFolder = path.join(process.cwd(), '..', '..');
const TEMPLATE_FOLDER = path.join(
  localFolder,
  'templates',
  'resolution-template',
);

logger.debug(
  { templateFolder: TEMPLATE_FOLDER },
  'Template folder initialized',
);

export async function setupTemplate(resolutionFolder: string) {
  try {
    if (fs.existsSync(resolutionFolder)) {
      return;
    }

    await fs.mkdir(resolutionFolder, { recursive: true });
    await fs.copy(TEMPLATE_FOLDER, resolutionFolder);
  } catch (error) {
    throw new Error(`Failed to setup template: ${error}`);
  }
}
