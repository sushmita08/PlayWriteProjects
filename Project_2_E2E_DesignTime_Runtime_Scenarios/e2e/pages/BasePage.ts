import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

/**
 * BasePage class that serves as the foundation for all page objects
 * Implements common methods and functionality to be inherited by specific page classes
 */
export class BasePage {
  readonly page: Page;
  readonly baseUrl: string;

  /**
   * Constructor for the BasePage
   * @param page - Playwright page object
   * @param path - Optional path to append to baseUrl when navigating
   */
  constructor(page: Page, protected path: string = '/') {
    if (!page) {
      throw new Error('Page instance is undefined in BasePage constructor');
    }
    this.page = page;
    this.baseUrl = process.env.BASE_URL || 'http://localhost:5173';
  }

  /**
   * Get element by test id
   * @param testId - The test id to find
   * @returns Locator for the element
   */
  protected getByTestId(testId: string): Locator {
    return this.page.locator(`[data-testid="${testId}"]`);
  }

  /**
   * Navigate to the page
   * @returns Promise that resolves when navigation is complete
   */
  async visit(params?: Record<string, string>): Promise<void> {
    const url = this.buildUrl(params);
    logger.info(`Navigating to: ${url}`);
    await this.page.goto(url);
    await this.waitForPageLoad();
  }

  /**
   * Build the full URL including any query parameters
   */
  protected buildUrl(params?: Record<string, string>): string {
    let url = `${this.baseUrl}${this.path}`;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        searchParams.append(key, value);
      });
      url += `?${searchParams.toString()}`;
    }
    return url;
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Take a screenshot of the current page state
   * @param name - Name of the screenshot
   */
  async takeScreenshot(name: string): Promise<void> {
    const screenshotPath = `./e2e/reports/screenshots/${name}_${new Date().toISOString().replace(/:/g, '-')}.png`;
    logger.info(`Taking screenshot: ${screenshotPath}`);
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
  }

  /**
   * Get page title
   * @returns The title of the page
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Click an element and wait for navigation or network idle
   * @param locator - The element to click
   */
  async clickAndWaitForNavigation(locator: Locator): Promise<void> {
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      locator.click()
    ]);
  }

  /**
   * Fill form field and wait for field to be populated
   * @param locator - The form field to fill
   * @param value - The value to enter
   */
  async fillField(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
    await locator.evaluate((el, value) => {
      if ((el as HTMLInputElement).value !== value) {
        (el as HTMLInputElement).value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, value);
  }

  /**
   * Wait for an element to be visible with a custom timeout
   * @param locator - The element to wait for
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForElement(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Check if an element exists on the page
   * @param locator - The element to check
   * @returns Boolean indicating if the element exists
   */
  async elementExists(locator: Locator): Promise<boolean> {
    return await locator.count() > 0;
  }

  /**
   * Get text content from an element
   * @param locator - The element to get text from
   * @returns The text content of the element
   */
  async getTextContent(locator: Locator): Promise<string | null> {
    return await locator.textContent();
  }

  /**
   * Scroll to an element
   * @param locator - The element to scroll to
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }
} 