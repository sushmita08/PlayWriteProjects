/**
 * Actions for prioritizing experiences
 */
import { Page } from '@playwright/test';
import { PrioritizePage } from '@e2e/pages/PrioritizePage';
import logger from '@e2e/utils/logger';

export interface PrioritizeConfig {
  experienceName: string;
  verifyAfterSave?: boolean;
}

/**
 * Prioritizes an experience by moving it to the top of the list
 */
export async function prioritizeExperience(
  page: Page,
  config: PrioritizeConfig
): Promise<void> {
  logger.info(`Starting to prioritize experience: ${config.experienceName}`);
  
  // Initialize page object
  const prioritizePage = new PrioritizePage(page);
  
  try {
    // Open prioritize modal
    await prioritizePage.openPrioritizeModal();
    await prioritizePage.waitForModalToLoad();
    
    // Drag experience to top
    await prioritizePage.dragExperienceToTop(config.experienceName);
    
    // Save changes
    await prioritizePage.savePriorities();
    
    // Verify if requested
    if (config.verifyAfterSave) {
      // Wait for save to complete and modal to reload
      await page.waitForTimeout(1000); // Wait for any animations
      
      // Get the first experience name in the list
      const firstExperienceName = await page
        .locator('.MuiDataGrid-rowReorderCell')
        .first()
        .textContent();
      
      // Verify the experience is at the top
      if (firstExperienceName?.includes(config.experienceName)) {
        logger.info('Successfully verified experience is at the top of the list');
      } else {
        throw new Error(`Experience ${config.experienceName} was not found at the top of the list`);
      }
    }
    
    // Go back
    await prioritizePage.goBack();
    
    logger.info(`Successfully prioritized experience: ${config.experienceName}`);
  } catch (error) {
    logger.error(`Failed to prioritize experience: ${error}`);
    throw error;
  }
} 