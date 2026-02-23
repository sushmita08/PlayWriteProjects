import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Define __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path for storing login state
export const testDataDir = path.join(__dirname, '..', 'test-data');
export const storageStatePath = path.join(testDataDir, 'state.json');

// Ensure test-data directory exists
export function ensureTestDataDir() {
    if (!fs.existsSync(testDataDir)) {
        fs.mkdirSync(testDataDir, { recursive: true });
    }
}
