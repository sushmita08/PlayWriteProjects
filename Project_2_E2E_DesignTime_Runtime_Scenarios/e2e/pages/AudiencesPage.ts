import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';
import { NetworkInterceptor } from '@e2e/utils/networkInterception';

export class AudiencesPage {
  readonly page: Page;
  readonly networkInterceptor: NetworkInterceptor;

  readonly audiencesTab: Locator;
  readonly createAudienceButton: Locator;
  readonly audienceName: Locator;
  readonly addFilterButton: Locator;
  readonly organicSeachCheckbox: Locator;
  readonly applyfilter: Locator;
  readonly catalogTab: Locator;
  readonly catalogCheckbox: Locator;
  readonly saveAudienceButton: Locator;
  readonly openAudience: Locator;
  readonly menuItem: Locator;
  readonly searchBox: Locator; 
  readonly searchResult: Locator;
  readonly editButton: Locator;
  readonly deleteButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly auditTrailButton: Locator;
  readonly auditTrailEntry: Locator;
  readonly noDataFoundText: Locator;
  
  //audience chart metrics
  // Define a static list of metrics
  private static readonly METRIC_NAME_MAPPING: Record<string, string> = {
    totalSessions: 'Scored Sessions',
    averageOrderValue: 'Average Order Value',
    totalRevenue: 'Total Revenue',
    conversionRate: 'Conversion Rate',
    revenuePerVisitor: 'Revenue Per Visitor',
    averageDiscountRate: 'Average Discount Rate',
    //addToCartRate: 'Add to Cart Rate'
};


  constructor(page: Page) {
    if (!page) {
      throw new Error('Page instance is undefined in AudiencesPage constructor');
    }
    this.page = page;
    this.networkInterceptor = new NetworkInterceptor(page);
    this.audiencesTab = page.getByRole('button', { name: 'Audiences' });
    this.createAudienceButton = page.getByRole('link', { name: 'Create Audience' });
    this.audienceName = page.getByRole('textbox', { name: 'New Audience' });
    this.addFilterButton = page.getByRole('button', { name: 'Add Filter' });
    this.organicSeachCheckbox = page.getByRole('checkbox', { name: 'Organic' });
    this.catalogTab = page.getByRole('tab', { name: 'Catalog' });
    this.catalogCheckbox = page.getByTestId('catalog-checkbox-books~shoes').getByRole('checkbox', { name: 'Books~shoes' });
    this.applyfilter = page.getByTestId('add-filters-button');
    this.saveAudienceButton = page.getByRole('button', { name: 'Save Audience' });
    this.openAudience = page.getByRole('link', { name: 'test 12' });

    // Search, Edit & Delete audience locator
    this.searchBox = page.getByRole('combobox', { name: 'Search' });
    this.searchResult = page.getByRole('heading', { name: 'Test' });
    this.menuItem = page.getByTestId('MoreVertIcon').locator('..'); 
    this.editButton = page.getByRole('menuitem', { name: 'Edit' });
    this.deleteButton = page.getByRole('menuitem', { name: 'Delete' });
    this.confirmDeleteButton = page.getByRole('button', { name: 'Confirm' });
    this.auditTrailButton = page.getByRole('menuitem', { name: 'Audit Trail' });
    this.auditTrailEntry = page.getByText('John1edit'); // Update as per UI
    this.deleteButton = page.getByRole('menuitem', { name: 'Delete' });
    this.confirmDeleteButton = page.getByRole('button', { name: 'Delete' });
    this.noDataFoundText = page.getByText('No data found');
  }
  
  async navigateToAudiences() {
    await this.audiencesTab.waitFor({ state: 'visible', timeout: 10000 });
    await this.audiencesTab.click();
    logger.info('Navigated to Audiences tab.');
  }

  async createNewAudience(audienceName: string) {
    await this.createAudienceButton.click();
    logger.info('Clicked Create Audience.');

    await this.audienceName.click();
    await this.audienceName.fill(audienceName);
    logger.info(`Entered audience name: ${audienceName}`);
  }
  
  async extractAudienceMetrics(): Promise<Record<string, number>> {
    const responseData = await this.networkInterceptor.captureResponse('c3/data/commandcenter/queryAudienceBuilderMetric');
  
    if (!responseData || !responseData.audienceMetrics) {
        throw new Error('❌ API response is empty or does not contain audienceMetrics');
    }
  
    const extractedMetrics: Record<string, number> = {};
  
    for (const apiMetric in AudiencesPage.METRIC_NAME_MAPPING) {
        const uiMetricName = AudiencesPage.METRIC_NAME_MAPPING[apiMetric];
  
        if (!(apiMetric in responseData.audienceMetrics)) {
            console.warn(`⚠️ API metric '${apiMetric}' not found in response. Expected UI name: '${uiMetricName}'`);
            continue;
        }
  
        const apiValue = responseData.audienceMetrics[apiMetric]?.value;
  
        if (apiValue === undefined || apiValue === null) {
            console.warn(`⚠️ API value for '${apiMetric}' (UI: '${uiMetricName}') is missing`);
            continue;
        }
  
        extractedMetrics[apiMetric] = apiValue;
        logger.info(`✅ Extracted: ${apiMetric} (${uiMetricName}) = ${apiValue}`);
    }
  
    return extractedMetrics;
  }
  

/**
   * 🟢 Format API value to match UI (K, M, B)
   */
 private formatMetricValue(value: number): string {
  if (value >= 1_000_000_000) {
    return (value / 1_000_000_000).toFixed(1) + 'B'; // Billions (e.g., 1.2B)
  } else if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M'; // Millions (e.g., 50M)
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'K'; // Thousands (e.g., 46.5K)
  }
  return value.toString(); // Small numbers remain as is
}

async getUIMetric(metricName: string): Promise<number> {
  const locator = this.page.locator(`xpath=//div[contains(text(), '${metricName}')]/following-sibling::div//h3`);
  const textContent = await locator.textContent();

  console.log(`📢 Raw UI text for ${metricName}:`, textContent);

  if (!textContent) {
    throw new Error(`❌ Could not find UI metric: ${metricName}`);
  }

  let cleanValue = textContent.replace(/[$,]/g, '').trim();

  if (cleanValue.endsWith('K')) {
    cleanValue = (parseFloat(cleanValue.replace('K', '')) * 1000).toString();
  } else if (cleanValue.endsWith('M')) {
    cleanValue = (parseFloat(cleanValue.replace('M', '')) * 1000000).toString();
  }

  console.log(`✅ Parsed UI value for ${metricName}:`, cleanValue);

  return parseFloat(cleanValue);
}


async verifyMetricsAgainstUI() {
  const apiMetrics = await this.extractAudienceMetrics();

  for (const apiMetric in AudiencesPage.METRIC_NAME_MAPPING) {
    const uiMetricName = AudiencesPage.METRIC_NAME_MAPPING[apiMetric];
    const uiValue = await this.getUIMetric(uiMetricName);
    const apiValue = apiMetrics[apiMetric];

    logger.info(`📢 Raw values -> ${uiMetricName}: API = ${apiValue}, UI = ${uiValue}`);

    if (apiValue === undefined || apiValue === null || isNaN(apiValue)) {
      logger.info(`⚠️ Skipping ${uiMetricName}: API value is missing or NaN`);
      continue;
    }

    if (uiValue === undefined || uiValue === null || isNaN(uiValue)) {
      logger.info(`⚠️ Skipping ${uiMetricName}: UI value is missing or NaN`);
      continue;
    }

    //Converting to numbers for comparison
    const formattedApiValue = Number(apiValue); 
    const formattedUiValue = Number(uiValue); 

    logger.info(`🔍 Comparing ${uiMetricName}: API = ${formattedApiValue}, UI = ${formattedUiValue}`);

    expect(Math.abs(formattedApiValue - formattedUiValue)).toBeLessThanOrEqual(50);

  }
}


async addFilter() {
    await this.addFilterButton.click();
    logger.info('Clicked on Add Filter.');

    await this.organicSeachCheckbox.check();
    logger.info('Checked Organic filter.');

    await this.applyfilter.click();
    logger.info('Applied filters.');
  }

  async saveAudience() {
    await this.saveAudienceButton.click();
    logger.info('Clicked Save Audience.');
  }

  async clickAudience(audienceName: string) {
    //await this.searchAudience(audienceName);

    await this.openAudience.click();
    logger.info('Opening the Audience', audienceName);
  }

  async openkebabMenu() {
    await this.menuItem.first().click();
  }

  async createAndSaveAudience(audienceName: string) {
    await this.createNewAudience(audienceName);
    await this.addFilter();
    await this.saveAudience();
  }

  async searchAudience(audienceName: string) {
    await this.searchBox.fill(audienceName);
    logger.info(`Entered search query: ${audienceName}`);

    const audienceLocator = this.page.locator('div').filter({ hasText: new RegExp(`^${audienceName}$`, 'i') }).first();
    await audienceLocator.click();
    logger.info(`Selected audience: ${audienceName}`);
  }

  async editAudience() {
    //await this.searchResult.click();
    await this.openkebabMenu();
    await this.editButton.click();
    logger.info('Editing audience...');

    await this.addFilterButton.click();
    await this.catalogTab.click();
    await this.catalogCheckbox.check();
    await this.applyfilter.click();
    logger.info('Added catalog filter.');

    await this.saveAudienceButton.click();
    logger.info('Audience details updated.');
  }


  async verifyAudienceExists(audienceName: string) {
    const audienceLocator = this.page.locator(`div >> text=${audienceName}`);
    await expect(audienceLocator).toBeVisible();
    logger.info(`✅ Verified audience exists: ${audienceName}`);
  }

  async verifyAudienceNotExists(audienceName: string) {
    const audienceLocator = this.page.locator(`div >> text=${audienceName}`);
    await expect(audienceLocator).not.toBeVisible();
    logger.info(`✅ Verified audience is deleted: ${audienceName}`);
  }

  async verifyAuditTrail() {
    //await this.searchResult.click();
    await this.openkebabMenu();
    await this.auditTrailButton.click();
    logger.info('Opened Audit Trail.');

    await this.auditTrailEntry.click();
    logger.info('Verified audit entry.');
  }

  async deleteAudience() {
   // await this.searchResult.click();
    await this.openkebabMenu();
    await this.deleteButton.click();
    await this.confirmDeleteButton.click();
    logger.info('Audience deleted successfully.');
  }

  async verifyAudienceDeleted() {
    await this.noDataFoundText.waitFor();
    logger.info('Verified that no data is found.');
  }
}
