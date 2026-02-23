import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';
export class TargetTabPage {
  readonly page: Page;
  
  // Experience name field
  readonly experienceNameInput: Locator;
  
  // Audience selection
  readonly audienceSelector: Locator;
  readonly createAudienceButton: Locator;
  readonly audienceSearchInput: Locator;
  readonly audienceInfoPanel: Locator;
  
  // Trigger selection
  readonly triggerSelector: Locator;
  readonly createTriggerButton: Locator;
  readonly triggerSearchInput: Locator;
  readonly triggerInfoPanel: Locator;
  
  // Device selection
  readonly allDevicesOption: Locator;
  readonly mobileDevicesOption: Locator;
  readonly desktopDevicesOption: Locator;
  readonly tabletDevicesOption: Locator;
  constructor(page: Page) {
    this.page = page;
    
    // Experience name field
    this.experienceNameInput = page.getByLabel('Experience Name');
    
    // Audience selection
    this.audienceSelector = page.getByRole('button', { name: 'Open' }).first();
    this.createAudienceButton = page.getByRole('button', { name: 'Create Audience' });
    this.audienceSearchInput = page.getByPlaceholder('Search Audience');
    this.audienceInfoPanel = page.locator('input.MuiAutocomplete-input[role="combobox"]').nth(0);
    
    // Trigger selection
    this.triggerSelector = page.getByRole('combobox', { name: 'Search for Trigger' });
    this.createTriggerButton = page.getByRole('button', { name: 'Create Trigger' });
    this.triggerSearchInput = page.getByPlaceholder('Search Trigger');
    this.triggerInfoPanel = page.locator('input.MuiAutocomplete-input[role="combobox"]').nth(1);
    
    // Device selection
    this.allDevicesOption = page.getByLabel('All Devices');
    this.mobileDevicesOption = page.getByLabel('Mobile');
    this.desktopDevicesOption = page.getByLabel('Desktop');
    this.tabletDevicesOption = page.getByLabel('Tablet');
  }
  async enterExperienceName(name: string) {
    await this.experienceNameInput.fill(name);
    logger.info(`Entered experience name: ${name}`);
  }
  async selectAudience(audienceName: string) {
    try {
      // Wait for the selector to be visible
      await this.page.waitForTimeout(1000);
      await this.audienceSelector.waitFor({ state: 'visible' });
      
      // Click and wait for dropdown
      await this.audienceSelector.click();
      await this.page.waitForLoadState('networkidle');
      
      // Wait for and find the audience option
      const audienceOption = this.page.getByRole('option', { name: audienceName });
      await audienceOption.waitFor({ state: 'visible' });
      await audienceOption.click();
      
      // Wait for selection to take effect
      await this.page.waitForLoadState('networkidle');
      await this.verifyAudienceSelected(audienceName);
      
      logger.info(`Selected audience: ${audienceName}`);
    } catch (error) {
      logger.error(`Failed to select audience ${audienceName}:`, error);
      throw error;
    }
  }
  async createNewAudience() {
    await this.createAudienceButton.click();
    logger.info('Clicked Create Audience button');
    // Note: This will open the audience creation flow which would need a separate page object
  }
  async selectTrigger(triggerName: string) {
    await this.triggerSelector.click();
    //await this.triggerSearchInput.fill(triggerName);
    const triggerOption = this.page.getByRole('option', { name: triggerName }).first();
    await triggerOption.click();
    logger.info(`Selected trigger: ${triggerName}`);
  }
  async createNewTrigger() {
    await this.createTriggerButton.click();
    logger.info('Clicked Create Trigger button');
    // Note: This will open the trigger creation flow which would need a separate page object
  }
  async selectAllDevices() {
    await this.allDevicesOption.click();
    logger.info('Selected All Devices option');
  }
  async selectMobileDevices() {
    await this.mobileDevicesOption.click();
    logger.info('Selected Mobile Devices option');
  }
  async selectDesktopDevices() {
    await this.desktopDevicesOption.click();
    logger.info('Selected Desktop Devices option');
  }
  async selectTabletDevices() {
    await this.tabletDevicesOption.click();
    logger.info('Selected Tablet Devices option');
  }
  async verifyAudienceSelected(audienceName: string) {
    // Wait for the input to have the correct value
    await expect(this.audienceInfoPanel).toHaveValue(audienceName);
    logger.info(`Verified audience ${audienceName} is selected`);
  }
  async verifyTriggerSelected(triggerName: string) {
    await expect(this.triggerInfoPanel).toHaveValue(triggerName);
    logger.info(`Verified trigger ${triggerName} is selected`);
  }
}
