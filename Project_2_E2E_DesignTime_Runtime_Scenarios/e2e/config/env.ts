import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import logger from '@e2e/utils/logger';

// Setup __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Load environment variables from .env files
 */
function loadEnvFile() {
  const testEnv = process.env.TEST_ENV || 'dev';
  const envFile = `.env.${testEnv}.local`;
  const envPath = path.join(__dirname, '..', envFile);

  // First load shared configuration
  const sharedEnvPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(sharedEnvPath)) {
    logger.info(`Loading shared environment from ${sharedEnvPath}`);
    dotenv.config({ path: sharedEnvPath });
  }

  // Then load environment-specific configuration
  if (fs.existsSync(envPath)) {
    logger.info(`Loading environment from ${envPath}`);
    dotenv.config({ path: envPath, override: true });
  } else {
    logger.error(`Environment file not found: ${envPath}`);
    throw new Error(`Environment file ${envFile} not found. Please create it from .env.example`);
  }
}

// Load environment variables
try {
  loadEnvFile();
  logger.info(`Environment loaded successfully for ${process.env.TEST_ENV || 'dev'}`);
} catch (error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
  logger.error(`Failed to load environment: ${errorMessage}`);
  process.exit(1);
}

/**
 * Environment configuration interface
 */
interface EnvConfig {
  username: string;
  password: string;
  baseURL: string;
  loginURL: string;
  webAppURL: string;
  apiKey: string;
  nsInfo: string;  // This will be used as namespace
  timeout: number;
  loadTimeout: number;
  retryCount: number;
  headless: boolean;
  slowMo: number;
  width: number;
  height: number;
}

/**
 * Get environment configuration
 */
export function getEnv(): EnvConfig {
  // Validate required environment variables
  const requiredVars = ['USERNAME', 'PASSWORD', 'API_KEY', 'NS_INFO', 'BASE_URL'];
  const missingVars = requiredVars.filter(key => !process.env[key]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  return {
    username: process.env.USERNAME!,
    password: process.env.PASSWORD!,
    baseURL: process.env.BASE_URL!,
    loginURL: `${process.env.BASE_URL}/login/`,
    webAppURL: process.env.WEBAPP_URL!,
    apiKey: process.env.API_KEY!,
    nsInfo: process.env.NS_INFO!,
    timeout: parseInt(process.env.TIMEOUT || '30000'),
    loadTimeout: parseInt(process.env.LOAD_TIMEOUT || '2000'),
    retryCount: parseInt(process.env.RETRY_COUNT || '2'),
    headless: process.env.HEADLESS !== 'false',
    slowMo: parseInt(process.env.SLOW_MO || '0'),
    width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
    height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
  };
}

/**
 * Check if authentication state should be preserved
 */
export const shouldPreserveAuth = (): boolean => {
  return process.env.PRESERVE_AUTH === 'true';
};