import { Page, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import logger from './logger';
import { visualConfig, ensureVisualDirectories, buildMaskSelectors } from '@e2e/config/visual.config';

// Ensure visual directories exist
ensureVisualDirectories();

interface VisualOptions {
  /**
   * Threshold for image comparison (0-1)
   * 0 means exact match, 1 means any difference is acceptable
   */
  threshold?: number;
  
  /**
   * Whether to capture the full page or just the viewport
   */
  fullPage?: boolean;
  
  /**
   * Masking selectors to ignore parts of the UI that may change
   * between test runs (e.g., timestamps, random IDs)
   */
  maskSelectors?: string[];
  
  /**
   * Viewport size to use for comparison
   */
  viewport?: { width: number; height: number };
}

/**
 * Capture a screenshot and compare with baseline
 * @param page - Playwright page object
 * @param name - Unique name for the snapshot
 * @param options - Options for visual comparison
 */
export async function compareScreenshot(
  page: Page,
  name: string,
  options: VisualOptions = {}
): Promise<void> {
  const {
    threshold = visualConfig.defaultThreshold,
    fullPage = visualConfig.defaultOptions.fullPage,
    maskSelectors = [],
    viewport,
  } = options;
  
  // Set viewport if specified
  if (viewport) {
    await page.setViewportSize(viewport);
  }

  // Wait for any animations to complete
  await page.waitForTimeout(500);
  
  // Apply masks to elements that may change between runs
  // Combine custom masks with global masks from config
  const combinedMaskSelectors = buildMaskSelectors(maskSelectors);
  await applyMasks(page, combinedMaskSelectors);
  
  // Determine file paths
  const sanitizedName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const snapshotPath = path.join(visualConfig.snapshotsDir, `${sanitizedName}.png`);
  const actualPath = path.join(visualConfig.resultsDir, `${sanitizedName}_actual.png`);
  const diffPath = path.join(visualConfig.resultsDir, `${sanitizedName}_diff.png`);
  
  // Capture current screenshot
  logger.info(`Taking screenshot for visual comparison: ${name}`);
  await page.screenshot({ path: actualPath, fullPage });
  
  // If baseline doesn't exist yet, create it
  if (!fs.existsSync(snapshotPath)) {
    logger.info(`No baseline exists for ${name}, creating one now`);
    fs.copyFileSync(actualPath, snapshotPath);
    return;
  }
  
  // Compare with baseline using Playwright's built-in comparison
  try {
    logger.info(`Comparing ${name} with baseline (threshold: ${threshold})`);
    await expect(await page.screenshot({ fullPage }))
      .toMatchSnapshot({ name: `${sanitizedName}.png`, threshold, maxDiffPixelRatio: threshold });
    
    logger.info(`Visual comparison passed for ${name}`);
  } catch (error: any) {
    // If comparison fails, save the diff image if it was created
    logger.error(`Visual comparison failed for ${name}: ${error}`);
    
    // Generate diff manually if Playwright didn't do it
    const errorMessage = error.toString();
    const match = errorMessage.match(/Snapshot comparison failed([\s\S]*)/);
    if (match && match[1]) {
      fs.writeFileSync(diffPath, `Visual comparison failed: ${match[1]}`, 'utf8');
    }
    
    throw error;
  }
}

/**
 * Apply masks to elements that may change between test runs
 * @param page - Playwright page object
 * @param selectors - CSS selectors to mask
 */
async function applyMasks(page: Page, selectors: string[]): Promise<void> {
  if (selectors.length === 0) return;
  
  await page.evaluate((selectorList) => {
    for (const selector of selectorList) {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        if (el instanceof HTMLElement) {
          // Create a mask element positioned exactly over the target
          const rect = el.getBoundingClientRect();
          const mask = document.createElement('div');
          mask.style.position = 'absolute';
          mask.style.top = `${rect.top}px`;
          mask.style.left = `${rect.left}px`;
          mask.style.width = `${rect.width}px`;
          mask.style.height = `${rect.height}px`;
          mask.style.backgroundColor = 'grey';
          mask.style.zIndex = '9999';
          mask.className = '_visual_test_mask';
          document.body.appendChild(mask);
        }
      });
    }
  }, selectors);
}

/**
 * Remove all applied masks from the page
 * @param page - Playwright page object
 */
export async function removeMasks(page: Page): Promise<void> {
  await page.evaluate(() => {
    const masks = document.querySelectorAll('._visual_test_mask');
    masks.forEach(mask => mask.remove());
  });
}

/**
 * Wait for a specific element to be visually stable
 * @param page - Playwright page object
 * @param selector - Element selector to wait for
 * @param timeout - Maximum wait time
 */
export async function waitForVisualStability(
  page: Page,
  selector: string,
  timeout: number = visualConfig.defaultOptions.timeout
): Promise<void> {
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeout) {
    // Capture element screenshot twice with a small delay
    const element = await page.$(selector);
    if (!element) {
      await page.waitForTimeout(100);
      continue;
    }
    
    const screenshot1 = await element.screenshot();
    await page.waitForTimeout(100); // Wait a bit
    const screenshot2 = await element.screenshot();
    
    // Compare byte arrays (very simple comparison)
    const areEqual = screenshot1.toString() === screenshot2.toString();
    if (areEqual) {
      logger.info(`Element ${selector} is visually stable`);
      return;
    }
    
    await page.waitForTimeout(100);
  }
  
  logger.warn(`Element ${selector} did not become visually stable within ${timeout}ms`);
} 