import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

/**
 * Modal component for interacting with dialogs and modals
 * Can be used across different pages where modals appear
 */
export class Modal {
  readonly page: Page;
  readonly modalContainer: Locator;
  readonly modalTitle: Locator;
  readonly closeButton: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;
  readonly modalContent: Locator;
  readonly modalForm: Locator;

  /**
   * Creates an instance of the Modal component
   * @param page - The Playwright page object
   * @param modalSelector - CSS selector for the modal container
   */
  constructor(page: Page, modalSelector: string = 'div[role="dialog"]') {
    this.page = page;
    this.modalContainer = page.locator(modalSelector);
    this.modalTitle = this.modalContainer.locator('h2, .modal-title, [data-testid="modal-title"]').first();
    this.closeButton = this.modalContainer.locator('button[aria-label="close"], .close-button, [data-testid="close-button"]').first();
    this.confirmButton = this.modalContainer.locator('button:has-text("Save"), button:has-text("OK"), button:has-text("Confirm"), [data-testid="confirm-button"]').first();
    this.cancelButton = this.modalContainer.locator('button:has-text("Cancel"), [data-testid="cancel-button"]').first();
    this.modalContent = this.modalContainer.locator('.modal-content, [data-testid="modal-content"]').first();
    this.modalForm = this.modalContainer.locator('form').first();
  }

  /**
   * Waits for the modal to appear
   * @param timeout - Maximum time to wait in milliseconds
   */
  async waitForModal(timeout: number = 5000): Promise<void> {
    await this.modalContainer.waitFor({ state: 'visible', timeout });
    logger.info('Modal appeared on screen');
  }

  /**
   * Checks if the modal is visible
   * @returns True if modal is visible, false otherwise
   */
  async isVisible(): Promise<boolean> {
    return await this.modalContainer.isVisible();
  }

  /**
   * Gets the modal title text
   * @returns Modal title text
   */
  async getTitle(): Promise<string | null> {
    if (await this.modalTitle.count() === 0) {
      return null;
    }
    return await this.modalTitle.textContent();
  }

  /**
   * Clicks the confirm/save/OK button
   */
  async confirm(): Promise<void> {
    if (await this.confirmButton.count() === 0) {
      throw new Error('Confirm button not found in modal');
    }
    
    logger.info('Clicking confirm button in modal');
    await this.confirmButton.click();
    
    // Wait for modal to disappear or for network to settle
    try {
      await this.page.waitForSelector(this.modalContainer.toString(), { 
        state: 'hidden', 
        timeout: 5000 
      });
    } catch (error) {
      logger.warn('Modal did not disappear after clicking confirm');
    }
    
    // Also wait for any network activity to complete
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Clicks the cancel button
   */
  async cancel(): Promise<void> {
    if (await this.cancelButton.count() === 0) {
      throw new Error('Cancel button not found in modal');
    }
    
    logger.info('Clicking cancel button in modal');
    await this.cancelButton.click();
    
    // Wait for modal to disappear
    try {
      await this.page.waitForSelector(this.modalContainer.toString(), { 
        state: 'hidden', 
        timeout: 5000 
      });
    } catch (error) {
      logger.warn('Modal did not disappear after clicking cancel');
    }
  }

  /**
   * Clicks the close (X) button
   */
  async close(): Promise<void> {
    if (await this.closeButton.count() === 0) {
      throw new Error('Close button not found in modal');
    }
    
    logger.info('Clicking close button (X) in modal');
    await this.closeButton.click();
    
    // Wait for modal to disappear
    try {
      await this.page.waitForSelector(this.modalContainer.toString(), { 
        state: 'hidden', 
        timeout: 5000 
      });
    } catch (error) {
      logger.warn('Modal did not disappear after clicking close button');
    }
  }

  /**
   * Fills a form field in the modal
   * @param fieldName - Field name attribute or data-testid
   * @param value - Value to fill
   */
  async fillField(fieldName: string, value: string): Promise<void> {
    const field = this.modalContainer.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"], [data-testid="${fieldName}"]`);
    
    if (await field.count() === 0) {
      throw new Error(`Field "${fieldName}" not found in modal`);
    }
    
    await field.clear();
    await field.fill(value);
    logger.info(`Filled field "${fieldName}" with value "${value}"`);
  }

  /**
   * Selects an option from a dropdown in the modal
   * @param fieldName - Field name attribute or data-testid
   * @param option - Option text or value to select
   */
  async selectOption(fieldName: string, option: string): Promise<void> {
    const selectField = this.modalContainer.locator(`select[name="${fieldName}"], [data-testid="${fieldName}"]`);
    
    if (await selectField.count() === 0) {
      throw new Error(`Select field "${fieldName}" not found in modal`);
    }
    
    await selectField.selectOption(option);
    logger.info(`Selected option "${option}" from field "${fieldName}"`);
  }

  /**
   * Gets the form data from the modal as an object
   * @returns Object with field names and values
   */
  async getFormData(): Promise<Record<string, string>> {
    const formData: Record<string, string> = {};
    
    // Get all input fields
    const inputFields = this.modalForm.locator('input, textarea, select');
    const count = await inputFields.count();
    
    for (let i = 0; i < count; i++) {
      const field = inputFields.nth(i);
      const name = await field.getAttribute('name');
      
      if (name) {
        const value = await field.inputValue();
        formData[name] = value;
      }
    }
    
    return formData;
  }
} 