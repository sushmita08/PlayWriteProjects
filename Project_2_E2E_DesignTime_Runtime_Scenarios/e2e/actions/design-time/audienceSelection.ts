import { Page } from '@playwright/test';
import { TargetTabPage } from '@e2e/pages/TargetTabPage';
import { AudienceCreationPage } from '@e2e/pages/AudienceCreationPage';
import logger from '@e2e/utils/logger';

export interface AudienceConfig {
  name: string;
  createNew: boolean;
  type?: string;
  description?: string;
  rules?: Array<{
    attribute: string;
    operator: string;
    value: string;
  }>;
}

export async function selectOrCreateAudience(
  page: Page,
  config: AudienceConfig
): Promise<void> {
  logger.info(`Handling audience selection: ${config.name} (Create New: ${config.createNew})`);
  
  const targetTab = new TargetTabPage(page);
  
  if (config.createNew) {
    // Use TargetTabPage to initiate audience creation
    await targetTab.createNewAudience();
    
    // Use AudienceCreationPage to handle the creation form
    const audienceCreation = new AudienceCreationPage(page);
    await audienceCreation.fillAudienceForm(config.name, {
      type: config.type,
      description: config.description,
      rules: config.rules
    });
    
    // Verify using TargetTabPage
    await targetTab.verifyAudienceSelected(config.name);
  } else {
    // Use TargetTabPage for selection
    await targetTab.selectAudience(config.name);
    await targetTab.verifyAudienceSelected(config.name);
  }
} 