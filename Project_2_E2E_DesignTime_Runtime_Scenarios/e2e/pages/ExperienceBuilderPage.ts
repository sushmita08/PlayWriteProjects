import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class ExperienceBuilderPage {
  readonly page: Page;
  
  // Common elements
  readonly saveButton: Locator;
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly publishButton: Locator;
  
  // Tab navigation
  readonly targetTab: Locator;
  readonly actionTab: Locator;
  readonly scheduleTab: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Common elements
    this.saveButton = page.getByRole('button', { name: 'Save as Draft' });
    this.nextButton = page.getByRole('button', { name: 'Next' });
    this.backButton = page.getByRole('button', { name: 'Back' });
    this.publishButton = page.getByRole('button', { name: 'Publish' });
    
    // Tab navigation
    this.targetTab = page.getByRole('tab', { name: 'Target' });
    this.actionTab = page.getByRole('tab', { name: 'Act' });
    this.scheduleTab = page.getByRole('tab', { name: 'Schedule' });
  }

  // Common navigation methods
  async clickSave() {
    await this.saveButton.click();
    logger.info('Clicked Save button');
  }

  async clickNext() {
    await this.nextButton.click();
    logger.info('Clicked Next button');
  }

  async clickBack() {
    await this.backButton.click();
    logger.info('Clicked Back button');
  }

  async clickPublish() {
    await this.publishButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.publishButton.click();
    logger.info('Clicked Publish button');
  }

  async navigateToTargetTab() {
    await this.targetTab.click();
    logger.info('Clicked Target tab button');
  }

  async navigateToActionTab() {
    await this.actionTab.click();
    logger.info('Clicked Action tab button');
  }

  async navigateToScheduleTab() {
    await this.scheduleTab.click();
    logger.info('Clicked Schedule tab button');
  }

  // Method to confirm publish in dialog
  async confirmPublish() {
    await this.publishButton.click();
  }
} 