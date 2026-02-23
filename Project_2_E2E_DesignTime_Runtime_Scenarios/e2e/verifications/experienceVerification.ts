/**
 * Experience verification utilities
 */
import { Page, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';

/**
 * Verifies that an experience is visible in the experience list
 */
export async function verifyExperienceExists(page: Page, experienceName: string): Promise<void> {
  logger.info(`Verifying that experience "${experienceName}" exists in the list`);
  
  // Search for the experience
  await page.getByRole('combobox', { name: 'Search' }).click();
  await page.getByRole('combobox', { name: 'Search' }).fill(experienceName);
  await page.waitForTimeout(2000); // Wait for search results
  
  // Verify the experience is found
  const experienceItem = page.getByRole('link', { name: experienceName });
  await expect(experienceItem).toBeVisible();
  logger.info(`Experience "${experienceName}" found in the list`);
}

/**
 * Verifies that an experience is published successfully
 */
export async function verifyExperiencePublished(page: Page, experienceName: string): Promise<void> {
  logger.info(`Verifying that experience "${experienceName}" is published`);
  
  // Verify we're on the experiences list page
  await expect(page).toHaveURL(/.*\/experience/);
  
  // Verify the experience exists
  await verifyExperienceExists(page, experienceName);
  
  // Open the experience to verify details (can be expanded with more checks)
  await page.getByRole('link', { name: experienceName }).click();
  await page.waitForTimeout(2000); // Wait for page to load
  
  // Verify we're on the experience details page
  await expect(page.getByText(experienceName)).toBeVisible();
  
  logger.info(`Experience "${experienceName}" is published successfully`);
}

/**
 * Verifies the elements of a banner experience
 */
export async function verifyBannerElements(page: Page): Promise<void> {
  logger.info('Verifying banner elements');
  
  // Verify container element (can be expanded with more checks)
  await expect(page.locator('.banner-container')).toBeVisible();
  
  // Verify text element (can be expanded with more checks)
  await expect(page.locator('.banner-text')).toBeVisible();
  
  // Verify button element (can be expanded with more checks)
  await expect(page.locator('.banner-button')).toBeVisible();
  
  logger.info('Banner elements verified successfully');
} 