import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class PrioritizePage {
  readonly page: Page;
  readonly prioritizeButton: Locator;
  readonly saveButton: Locator;
  readonly backButton: Locator;
  readonly experienceGrid: Locator;

  constructor(page: Page) {
    this.page = page;
    this.prioritizeButton = page.getByTestId('prioritize-experiences-button');
    this.saveButton = page.getByTestId('save-audience-button');
    this.backButton = page.getByTestId('back-button');
    this.experienceGrid = page.locator('.MuiDataGrid-root');
  }

  async openPrioritizeModal() {
    await this.prioritizeButton.click();
    logger.info('Opened prioritize experiences modal');
  }

  async dragExperienceToTop(experienceName: string) {
    // Get the drag handle for the experience row
    const dragHandle = this.page
      .locator('.MuiDataGrid-rowReorderCell')
      .filter({ hasText: experienceName })
      .first();
    
    // Get the first row's drag handle as target
    const targetRow = this.page
      .locator('.MuiDataGrid-rowReorderCell')
      .first();
    
    // Perform the drag and drop
    await dragHandle.dragTo(targetRow);
    logger.info(`Dragged experience "${experienceName}" to top position`);
  }

  async savePriorities() {
    await this.saveButton.click();
    logger.info('Saved experience priorities');
  }

  async goBack() {
    await this.backButton.click();
    logger.info('Clicked back button');
  }

  async waitForModalToLoad() {
    // Wait for both the save button and the grid to be visible
    await this.page.waitForSelector('[data-testid="save-audience-button"]');
    await this.page.waitForSelector('.MuiDataGrid-root');
    logger.info('Prioritize modal loaded');
  }
} 