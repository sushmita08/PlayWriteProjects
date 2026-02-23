import { BasePage } from './BasePage';
import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

// Types for trigger configurations
export type PredictionLabel = 'Unlikely to buy' | 'On the fence' | 'Highly likely to buy';

export type PredictionTypeConfig = {
  labels: PredictionLabel[];
};

export type PageTypeConfig = {
  includePages?: string[];
  excludeUrls?: string[];
};

type UserActivityOperator = 'At least' | '1 To' | 'Exactly';
type SessionActivityOperator = 'equals' | 'does not equal' | 'is greater than' | 'is less than' | 'equals ignore case' | 'like';

type SessionActivityCondition = {
  field: string;
  operator: SessionActivityOperator;
  value: string | number;
  attributes?: { 
    field: string; 
    operator: string; 
    value: string | number;
  }[];
};

export type SessionActivityConfig = {
  matchType: 'all' | 'any';
  conditions: SessionActivityCondition[];
};

type UserActivityCondition = {
  field: string;
  operator: UserActivityOperator;
  value: number;
  attributes?: { 
    field: string; 
    operator: string; 
    value: string | number;  // Allow both string and number
  }[];
};

export type UserActivityConfig = {
  matchType: 'all' | 'any';
  conditions: UserActivityCondition[];
};

export type TriggerConfig = {
  pageType?: PageTypeConfig;
  prediction?: PredictionTypeConfig;
  userActivity?: UserActivityConfig;
  sessionActivity?: SessionActivityConfig;
};

export class TriggerCreationPage extends BasePage {
  readonly page: Page;
  
  // Base locators
  private readonly triggerNameInput: Locator;
  private readonly saveTriggerButton: Locator;
  private readonly pageTypeTriggerButton: Locator;
  private readonly predictionTypeTriggerButton: Locator;
  private readonly userActivityTypeTriggerButton: Locator;
  private readonly sessionActivityTypeTriggerButton: Locator;

  // Page Type specific locators
  private readonly pageTypeSearchInput: Locator;
  private readonly pageTypeIncludeDropdown: Locator;
  private readonly pageTypeExcludeUrlInput: Locator;

  // Prediction Type specific locators
  private readonly predictionLabelOptions: Locator;

  // User Activity specific locators
  private readonly userActivityAllMatchTypeRadio: Locator;
  private readonly userActivityAnyMatchTypeRadio: Locator;
  private readonly userActivityAddConditionButton: Locator;
  private readonly userActivitySection: Locator;
  private readonly userActivityFieldDropdown: Locator;
  private readonly userActivityOperatorDropdown: Locator;
  private readonly userActivityValueInput: Locator;
  private readonly userActivityRemoveConditionButton: Locator;

  // Session Activity specific locators
  private readonly sessionActivityAllMatchTypeRadio: Locator;
  private readonly sessionActivityAnyMatchTypeRadio: Locator;
  private readonly sessionActivityAddConditionButton: Locator;
  private readonly sessionActivitySection: Locator;
  private readonly sessionActivityFieldDropdown: Locator;
  private readonly sessionActivityOperatorDropdown: Locator;
  private readonly sessionActivityValueInput: Locator;
  private readonly sessionActivityRemoveConditionButton: Locator;

  constructor(page: Page) {
    super(page, '/triggers/create');
    this.page = page;
    
    // Initialize base locators
    this.triggerNameInput = page.getByRole('textbox', { name: 'Trigger Name' });
    this.saveTriggerButton = page.getByRole('button', { name: 'Save' });
    this.pageTypeTriggerButton = page.getByRole('button', { name: 'Page Type' });
    this.predictionTypeTriggerButton = page.getByRole('button', { name: 'Predictions' });
    this.userActivityTypeTriggerButton = page.getByRole('button', { name: 'User Activity' });
    this.sessionActivityTypeTriggerButton = page.getByRole('button', { name: 'Session Activity' });

    // Initialize Page Type specific locators
    this.pageTypeSearchInput = page.getByRole('combobox', { name: 'Page Type' });
    this.pageTypeIncludeDropdown = page.getByTestId('page-type-include-dropdown');
    this.pageTypeExcludeUrlInput = page.getByRole('textbox', { name: 'Enter URL' });

    // Initialize Prediction Type specific locators
    this.predictionLabelOptions = page.getByTestId('prediction-card-option');

    // Initialize User Activity specific locators
    this.userActivityAllMatchTypeRadio = page.getByRole('radio', { name: 'All of the following' });
    this.userActivityAnyMatchTypeRadio = page.getByRole('radio', { name: 'Any of the following' });
    this.userActivityAddConditionButton = page.getByRole('button', { name: 'Add Condition' });
    this.userActivitySection = page.getByTestId('user-activity-section');
    this.userActivityFieldDropdown = page.getByRole('combobox', { name: 'Field' });
    this.userActivityOperatorDropdown = page.getByRole('combobox', { name: 'Operator' });
    this.userActivityValueInput = page.getByRole('textbox', { name: 'Enter number' });
    this.userActivityRemoveConditionButton = page.getByRole('button', { name: 'Remove Condition' });

    // Initialize Session Activity specific locators
    this.sessionActivityAllMatchTypeRadio = page.getByRole('radio', { name: 'All of the following' });
    this.sessionActivityAnyMatchTypeRadio = page.getByRole('radio', { name: 'Any of the following' });
    this.sessionActivityAddConditionButton = page.getByTestId('add-attribute-button');
    this.sessionActivitySection = page.getByTestId('session-activity-section');
    this.sessionActivityFieldDropdown = page.getByRole('combobox', { name: 'Select field' });
    this.sessionActivityOperatorDropdown = page.getByRole('combobox', { name: 'Select operator' });
    this.sessionActivityValueInput = page.getByRole('textbox', { name: 'Enter value' });
    this.sessionActivityRemoveConditionButton = page.getByRole('button', { name: 'Remove Condition' });
  }

  async selectTriggerType(type: 'page' | 'prediction' | 'userActivity' | 'sessionActivity'): Promise<void> {
    logger.info(`Selecting trigger type: ${type}`);
    switch (type) {
      case 'page':
        await this.pageTypeTriggerButton.click();
        break;
      case 'prediction':
        await this.predictionTypeTriggerButton.click();
        break;
      case 'userActivity':
        await this.userActivityTypeTriggerButton.click();
        break;
      case 'sessionActivity':
        await this.sessionActivityTypeTriggerButton.click();
        break;
      default:
        throw new Error(`Unsupported trigger type: ${type}`);
    }
    await this.page.waitForLoadState('networkidle');
  }

  async configureUserActivityType(config: UserActivityConfig): Promise<void> {
    logger.info('Configuring user activity trigger', config);

    // Select match type (all/any)
    if (config.matchType === 'all') {
      await this.userActivityAllMatchTypeRadio.click();
    } else {
      await this.userActivityAnyMatchTypeRadio.click();
    }

    // Remove existing conditions if any
    const existingConditions = await this.userActivityRemoveConditionButton.all();
    for (const removeButton of existingConditions) {
      await removeButton.click();
    }

    // Add new conditions
    for (const [index, condition] of config.conditions.entries()) {
      // For conditions after the first one, click Add Condition
      if (index > 0) {
        await this.userActivityAddConditionButton.click();
        await this.page.waitForTimeout(500); // Wait for animation
      }
      
      // Select field
      await this.userActivityFieldDropdown.last().click();
      await this.page.waitForTimeout(500);
      await this.page.getByRole('option', { name: condition.field }).click();
      await this.page.waitForTimeout(500);

      // Select operator
      await this.userActivityOperatorDropdown.last().click();
      await this.page.waitForTimeout(500);
      await this.page.getByRole('option', { name: condition.operator }).click();
      await this.page.waitForTimeout(500);

      // Enter value
      await this.userActivityValueInput.last().click();
      await this.userActivityValueInput.last().fill(condition.value.toString());
      await this.page.waitForTimeout(500);

      // Handle attributes if present
      if (condition.attributes?.length) {
        for (const attribute of condition.attributes) {
          await this.page.getByRole('button', { name: 'Add Attribute' }).last().click();
          await this.page.waitForTimeout(500);
          
          // Select attribute field
          await this.page.getByRole('combobox', { name: 'Select field' }).last().click();
          await this.page.waitForTimeout(500);
          await this.page.getByRole('option', { name: attribute.field }).click();
          await this.page.waitForTimeout(500);

          // Select attribute operator
          await this.page.getByRole('combobox', { name: 'Select operator' }).last().click();
          await this.page.waitForTimeout(500);
          await this.page.getByRole('option', { name: attribute.operator }).click();
          await this.page.waitForTimeout(500);

          // Enter attribute value
          await this.page.getByRole('textbox', { name: 'Enter value' }).last().fill(attribute.value.toString());
          await this.page.waitForTimeout(500);
        }
      }
    }

    await this.page.waitForLoadState('networkidle');
  }

  async configurePageType(config: PageTypeConfig): Promise<void> {
    logger.info('Configuring page type trigger', config);

    // Click the page type button to expand the section
    //await this.pageTypeTriggerButton.click();
    //await this.page.waitForTimeout(500); // Wait for animation
    await this.page.getByRole('combobox', { name: 'Page Type' }).click();

    if (config.includePages) {
      for (const pageName of config.includePages) {
        // Map the page name to its corresponding test ID
        const pageNameToTestId: { [key: string]: string } = {
          'Searched': 'search',
          'viewed Home': 'view_home',
          'viewed product details': 'view_product',
          'viewed category or product listing pages': 'view_category'
        };
        
        const testId = pageNameToTestId[pageName];
        if (!testId) {
          logger.warn(`No test ID mapping found for page name: ${pageName}`);
          continue;
        }

        // Use the correct checkbox locator
        const checkbox = this.page.getByTestId(`multi-select-checkbox-${testId}`).getByRole('checkbox');
        await checkbox.check();
        await this.page.waitForTimeout(500); // Wait for state update
        
      }
    }
    await this.page.getByText('Includesessions with page type').click();
    if (config.excludeUrls) {
      for (const url of config.excludeUrls) {
        // Enter URL
        await this.pageTypeExcludeUrlInput.fill(url);
        
        // Click outside using text content
        await this.page.getByText('Excludesessions with page type').click();
        
        // Wait for the URL chip to appear and any animations to complete
        await this.page.waitForTimeout(500);
      }
    }

    await this.page.waitForLoadState('networkidle');
  }

  async configurePredictionType(config: PredictionTypeConfig): Promise<void> {
    logger.info('Configuring prediction type trigger', config);

    for (const label of config.labels) {
      // Find and click the checkbox for each prediction label
      const labelOption = this.page.locator('[data-testid="prediction-card-option"]', {
        has: this.page.getByText(label, { exact: true })
      });
      await labelOption.locator('[data-testid="prediction-card-option-checkbox"]').click();
      
      // Wait a bit for any animations or state updates
      await this.page.waitForTimeout(500);
    }

    await this.page.waitForLoadState('networkidle');
  }

  async configureSessionActivityType(config: SessionActivityConfig): Promise<void> {
    logger.info('Configuring session activity trigger', config);

    // Add new conditions
    for (const [index, condition] of config.conditions.entries()) {
      // For conditions after the first one, click Add Condition
      if (index > 0) {
        await this.sessionActivityAddConditionButton.click();
      }
      
      // Select field using the precise locator
      await this.page.locator('.MuiStack-root > div > div > div > .MuiAutocomplete-root > .MuiFormControl-root > .MuiInputBase-root > .MuiAutocomplete-endAdornment > .MuiButtonBase-root').first().click();
      await this.page.getByRole('option', { name: condition.field }).click();

      // Select operator using the precise locator
      await this.page.locator('.MuiStack-root > div > div:nth-child(2) > div > .MuiAutocomplete-root > .MuiFormControl-root > .MuiInputBase-root > .MuiAutocomplete-endAdornment > .MuiButtonBase-root').click();
      await this.page.getByRole('option', { name: condition.operator, exact: true }).click();

      // Enter value - using exact locator from codegen
      const valueInput = this.page.getByRole('textbox', { name: 'Enter value' }).nth(0);
      await valueInput.click();
      await valueInput.fill(condition.value.toString());

      // Handle attributes if present
      if (condition.attributes?.length) {
        for (const attribute of condition.attributes) {
          await this.page.getByTestId('add-attribute-button').click();
          await this.page.waitForTimeout(500); // Wait for animation
          
          // Select attribute field
          await this.page.locator(`div:nth-child(3) > .MuiStack-root > div > div > div > .MuiAutocomplete-root > .MuiFormControl-root > .MuiInputBase-root > .MuiAutocomplete-endAdornment > .MuiButtonBase-root`).first().click();
          await this.page.getByRole('option', { name: attribute.field }).click();
          await this.page.waitForTimeout(500);

          // Select attribute operator
          await this.page.locator(`div:nth-child(3) > .MuiStack-root > div > div:nth-child(2) > div > .MuiAutocomplete-root > .MuiFormControl-root > .MuiInputBase-root > .MuiAutocomplete-endAdornment > .MuiButtonBase-root`).click();
          await this.page.getByRole('option', { name: attribute.operator }).click();
          await this.page.waitForTimeout(500);

          // Enter attribute value - using exact locator from codegen
          const attrValueInput = this.page.getByRole('textbox', { name: 'Enter value' }).nth(2);
          await attrValueInput.click();
          await attrValueInput.fill(attribute.value.toString());
          await this.page.waitForTimeout(500);
        }
      }
    }

    await this.page.waitForLoadState('networkidle');
  }

  async fillTriggerForm(triggerName: string, config?: {
    types?: ('page' | 'prediction' | 'userActivity' | 'sessionActivity')[];
    description?: string;
    conditions?: string[];
    typeConfigs?: TriggerConfig;
  }): Promise<void> {
    logger.info(`Filling trigger form with name: ${triggerName}`);

    // First, fill in the trigger name
    await this.triggerNameInput.fill(triggerName);
    await this.page.waitForTimeout(500); // Wait for any validation

    // Then handle trigger type selection if provided
    if (config?.types?.length) {
      for (const type of config.types) {
        await this.selectTriggerType(type);

        // Configure specific trigger type settings
        if (type === 'page' && config.typeConfigs?.pageType) {
          await this.configurePageType(config.typeConfigs.pageType);
        } else if (type === 'userActivity' && config.typeConfigs?.userActivity) {
          await this.configureUserActivityType(config.typeConfigs.userActivity);
        } else if (type === 'prediction' && config.typeConfigs?.prediction) {
          await this.configurePredictionType(config.typeConfigs.prediction);
        } else if (type === 'sessionActivity' && config.typeConfigs?.sessionActivity) {
          await this.configureSessionActivityType(config.typeConfigs.sessionActivity);
        }
      }
    }

    // Save the trigger
    await this.saveTriggerButton.click();
    await this.page.waitForLoadState('networkidle');
    logger.info('Trigger form filled and saved');
  }

  private async setupTriggerConditions(conditions: string[]): Promise<void> {
    logger.info('Setting up trigger conditions');
    // Implementation for setting up trigger conditions
    // This would depend on your specific UI implementation
  }
} 