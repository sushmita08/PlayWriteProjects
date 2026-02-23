import { BasePage } from './BasePage';
import { Page } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class AudienceCreationPage extends BasePage {
  // Locators for audience creation form
  private readonly audienceNameInput = this.page.locator('[data-testid="audience-name-input"]');
  private readonly saveAudienceButton = this.page.locator('[data-testid="save-audience-button"]');
  private readonly audienceTypeDropdown = this.page.locator('[data-testid="audience-type-dropdown"]');
  private readonly audienceDescriptionInput = this.page.locator('[data-testid="audience-description-input"]');
  private readonly audienceRulesSection = this.page.locator('[data-testid="audience-rules-section"]');
  private readonly addRuleButton = this.page.locator('[data-testid="add-rule-button"]');

  constructor(page: Page) {
    super(page);
  }

  async fillAudienceForm(audienceName: string, config?: {
    type?: string;
    description?: string;
    rules?: Array<{
      attribute: string;
      operator: string;
      value: string;
    }>;
  }): Promise<void> {
    logger.info(`Filling audience form: ${audienceName}`);
    await this.audienceNameInput.fill(audienceName);

    if (config) {
      if (config.type) {
        await this.audienceTypeDropdown.click();
        await this.page.locator(`text=${config.type}`).click();
      }

      if (config.description) {
        await this.audienceDescriptionInput.fill(config.description);
      }

      if (config.rules) {
        await this.setupAudienceRules(config.rules);
      }
    }

    await this.saveAudienceButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  private async setupAudienceRules(rules: Array<{
    attribute: string;
    operator: string;
    value: string;
  }>): Promise<void> {
    logger.info('Setting up audience rules');
    for (const rule of rules) {
      await this.addRuleButton.click();
      // Implementation for setting up individual rules
      // This would depend on your specific UI implementation
    }
  }
} 