import { Page } from '@playwright/test';
import { TargetTabPage } from '@e2e/pages/TargetTabPage';
import { TriggerCreationPage, PredictionLabel } from '@e2e/pages/TriggerCreationPage';
import logger from '@e2e/utils/logger';

export interface TriggerConfig {
  name: string;
  createNew: boolean;
  type?: 'page' | 'prediction' | 'userActivity' | 'sessionActivity';
  types?: ('page' | 'prediction' | 'userActivity' | 'sessionActivity')[];
  typeConfigs?: {
    pageType?: {
      includePages?: string[];
      excludeUrls?: string[];
    };
    prediction?: {
      labels: PredictionLabel[];
    };
    userActivity?: {
      matchType: 'all' | 'any';
      conditions: Array<{
        field: string;
        operator: 'At least' | '1 To' | 'Exactly';
        value: number;
        attributes?: Array<{
          field: string;
          operator: 'equals' | 'equals ignore case' | 'does not equal' | 'is greater than' | 'is less than' | 'is greater than or equal to' | 'is less than or equal to' | 'contains';
          value: string | number;  // Allow both string and number values
        }>;
      }>;
    };
    sessionActivity?: {
      matchType: 'all' | 'any';
      conditions: Array<{
        field: string;
        operator: 'equals' | 'equals ignore case' | 'does not equal' | 'is greater than' | 'is less than' | 'like';
        value: string | number;
        attributes?: Array<{
          field: string;
          operator: string;
          value: string | number;
        }>;
      }>;
    };
  };
}

export async function selectOrCreateTrigger(
  page: Page,
  config: TriggerConfig
): Promise<void> {
  logger.info(`Handling trigger selection: ${config.name} (Create New: ${config.createNew})`);
  
  const targetTab = new TargetTabPage(page);
  
  if (config.createNew) {
    // Use TargetTabPage to initiate trigger creation
    await targetTab.createNewTrigger();
    
    // Use TriggerCreationPage to handle the creation form
    const triggerCreation = new TriggerCreationPage(page);
    await triggerCreation.fillTriggerForm(config.name, {
      types: config.types || (config.type ? [config.type] : undefined),
      typeConfigs: config.typeConfigs
    });
    
    // Verify using TargetTabPage
    await targetTab.verifyTriggerSelected(config.name);
  } else {
    // Use TargetTabPage for selection
    await targetTab.selectTrigger(config.name);
    await targetTab.verifyTriggerSelected(config.name);
  }
} 