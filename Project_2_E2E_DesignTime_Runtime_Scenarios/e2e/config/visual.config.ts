import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

// Setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Visual testing configuration
export const visualConfig = {
  // Directory for storing visual snapshots
  snapshotsDir: path.join(__dirname, '..', 'visual-snapshots'),
  
  // Directory for storing visual test results
  resultsDir: path.join(__dirname, '..', 'reports', 'visual-results'),
  
  // Default threshold for pixel comparison (0-1)
  // 0 means identical, 1 means any difference is accepted
  defaultThreshold: 0.2,
  
  // Default configuration for visual tests
  defaultOptions: {
    fullPage: true,
    timeout: 5000
  },
  
  // Elements that should always be masked in visual comparisons
  // These are dynamic elements that change between runs
  globalMaskSelectors: [
    '.timestamp',
    '.date-picker',
    '.user-avatar',
    '[data-testid="notification-badge"]',
    '[data-testid="last-updated"]'
  ],
  
  // Viewports to test for responsive designs
  viewports: {
    desktop: { width: 1280, height: 720 },
    tablet: { width: 768, height: 1024 },
    mobile: { width: 375, height: 667 }
  }
};

// Ensure visual directories exist
export function ensureVisualDirectories(): void {
  [visualConfig.snapshotsDir, visualConfig.resultsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

// Get a viewport configuration by name
export function getViewport(name: keyof typeof visualConfig.viewports): { width: number; height: number } {
  return visualConfig.viewports[name] || visualConfig.viewports.desktop;
}

// Build a mask selector list, combining global masks with custom ones
export function buildMaskSelectors(customSelectors: string[] = []): string[] {
  return [...visualConfig.globalMaskSelectors, ...customSelectors];
} 