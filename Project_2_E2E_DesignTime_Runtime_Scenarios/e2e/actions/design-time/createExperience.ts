/**
 * Actions for creating experiences
 */
import { Page } from '@playwright/test';
import { ExperiencesPage } from '@e2e/pages/ExperiencesPage';
import { ExperienceBuilderPage } from '@e2e/pages/ExperienceBuilderPage';
import { TargetTabPage } from '@e2e/pages/TargetTabPage';
import logger from '@e2e/utils/logger';
import { TriggerConfig, selectOrCreateTrigger } from './triggerSelection';

export interface ExperienceConfig {
  name: string;
  trigger?: TriggerConfig;
  audience?: {
    name: string;
    createNew: boolean;
  };
  devices?: string[];
}

/**
 * Navigate to experiences page and start creating a new experience
 */
export async function navigateToCreateExperience(page: Page): Promise<{
  experiencesPage: ExperiencesPage;
  experienceBuilder: ExperienceBuilderPage;
}> {
  logger.info('Navigating to create a new experience');
  
  // Wait for page to fully load
  await page.waitForLoadState('networkidle');
  
  // Initialize page objects
  const experiencesPage = new ExperiencesPage(page);
  const experienceBuilder = new ExperienceBuilderPage(page);
  
  // Wait for page to load before navigating
  await experiencesPage.waitForPageToLoad();
  
  // Navigate to Experiences and create new experience
  await experiencesPage.navigateToExperience();
  await experiencesPage.createExperience();
  
  logger.info('Started creating a new experience');
  return { experiencesPage, experienceBuilder };
}

/**
 * Configure the basic details of an experience in the Target tab
 */
export async function configureExperienceTargetTab(
  page: Page, 
  config: ExperienceConfig
): Promise<{
  experienceName: string;
  targetTab: TargetTabPage;
}> {
  logger.info(`Configuring experience target tab with name: ${config.name}`);
  
  // Initialize page objects
  const targetTab = new TargetTabPage(page);
  
  // Use provided name or generate timestamp-based name
  const experienceName = config.name || `Test Experience ${Date.now()}`;
  
  // Fill in basic information
  await targetTab.enterExperienceName(experienceName);
  
  // Handle trigger selection if provided
  if (config.trigger) {
    await selectOrCreateTrigger(page, config.trigger);
  }
  
  // Handle audience selection if provided
  if (config.audience) {
    if (config.audience.createNew) {
      await targetTab.createNewAudience();
      // Note: Additional steps for new audience creation would be handled by a separate page object
    } else {
      await targetTab.selectAudience(config.audience.name);
    }
  }
  
  // Handle device selection if provided
  if (config.devices) {
    for (const device of config.devices) {
      switch (device.toLowerCase()) {
        case 'all':
          await targetTab.selectAllDevices();
          break;
        case 'mobile':
          await targetTab.selectMobileDevices();
          break;
        case 'desktop':
          await targetTab.selectDesktopDevices();
          break;
        case 'tablet':
          await targetTab.selectTabletDevices();
          break;
      }
    }
  }
  
  logger.info(`Experience target tab configured with name: ${experienceName}`);
  return { experienceName, targetTab };
}

/**
 * Publish an experience
 */
export async function publishExperience(
  page: Page,
  experienceBuilder: ExperienceBuilderPage
): Promise<void> {
  logger.info('Publishing experience');
  
  // Publish the experience
  await experienceBuilder.clickPublish();
  await experienceBuilder.confirmPublish();
  
  // Wait for redirect after publish
  await page.waitForURL(/.*\/experience/);
  
  logger.info('Experience published successfully');
}

export async function createExperience(
  page: Page,
  config: ExperienceConfig
): Promise<{ experienceName: string }> {
  logger.info(`Starting experience creation: ${config.name}`);
  
  // Navigate to experiences page and create new experience
  const experiencePage = new ExperiencesPage(page);
  await experiencePage.navigateToExperience();
  await experiencePage.waitForPageToLoad();
  await experiencePage.createExperience();
  
  // Initialize target tab
  const targetTab = new TargetTabPage(page);
  
  // Set experience name
  await targetTab.enterExperienceName(config.name);
  
  // Handle trigger selection if provided
  if (config.trigger) {
    if (config.trigger.createNew) {
      await targetTab.createNewTrigger();
      // Note: Additional steps for new trigger creation would be handled by a separate page object
    } else {
      await targetTab.selectTrigger(config.trigger.name);
      await targetTab.verifyTriggerSelected(config.trigger.name);
    }
  }
  
  // Handle audience selection if provided
  if (config.audience) {
    if (config.audience.createNew) {
      await targetTab.createNewAudience();
      // Note: Additional steps for new audience creation would be handled by a separate page object
    } else {
      await targetTab.selectAudience(config.audience.name);
      await targetTab.verifyAudienceSelected(config.audience.name);
    }
  }
  
  // Handle device selection if provided
  if (config.devices) {
    for (const device of config.devices) {
      switch (device.toLowerCase()) {
        case 'all':
          await targetTab.selectAllDevices();
          break;
        case 'mobile':
          await targetTab.selectMobileDevices();
          break;
        case 'desktop':
          await targetTab.selectDesktopDevices();
          break;
        case 'tablet':
          await targetTab.selectTabletDevices();
          break;
      }
    }
  }
  
  logger.info(`Experience "${config.name}" created successfully`);
  return { experienceName: config.name };
} 