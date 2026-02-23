import fs from 'fs';
import path from 'path';
import logger from '@e2e/utils/logger';
import { fileURLToPath } from "url";
import { dirname } from "path";
import { shouldPreserveAuth } from './env';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const storageStatePath = path.join(__dirname, '..', 'test-data', 'state.json');


async function globalTeardown() {
  logger.info('Global Teardown: Cleaning up resources...');

  // Delete stored session data based on the PRESERVE_AUTH setting
  if (!shouldPreserveAuth() && fs.existsSync(storageStatePath)) {
    fs.unlinkSync(storageStatePath);
    logger.info('Deleted stored session state.');
  } else if (fs.existsSync(storageStatePath)) {
    logger.info('Preserved authentication state for future test runs.');
  }

  // Any additional cleanup logic can go here
  logger.info('Global Teardown: Completed.');
}

export default globalTeardown;
