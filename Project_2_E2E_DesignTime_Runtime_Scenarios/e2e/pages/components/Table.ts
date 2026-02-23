import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

/**
 * Table component for interacting with UI tables
 * Can be used across different pages where tables appear
 */
export class Table {
  readonly page: Page;
  readonly tableContainer: Locator;
  readonly tableHeaders: Locator;
  readonly tableRows: Locator;
  readonly tableCells: Locator;
  readonly sortButtons: Locator;
  readonly paginationControls: Locator;
  readonly searchBox: Locator;

  /**
   * Creates an instance of the Table component
   * @param page - The Playwright page object
   * @param tableSelector - CSS selector for the table container
   */
  constructor(page: Page, tableSelector: string) {
    this.page = page;
    this.tableContainer = page.locator(tableSelector);
    this.tableHeaders = this.tableContainer.locator('thead th');
    this.tableRows = this.tableContainer.locator('tbody tr');
    this.tableCells = this.tableContainer.locator('tbody td');
    this.sortButtons = this.tableContainer.locator('th [data-testid*="sort"]');
    this.paginationControls = page.locator('[data-testid="pagination-controls"]');
    this.searchBox = page.locator('[data-testid="table-search"]');
  }

  /**
   * Gets all header text values
   * @returns Array of header text values
   */
  async getHeaders(): Promise<string[]> {
    const count = await this.tableHeaders.count();
    const headers = [];
    
    for (let i = 0; i < count; i++) {
      const headerText = await this.tableHeaders.nth(i).textContent();
      headers.push(headerText?.trim() || '');
    }
    
    return headers;
  }

  /**
   * Gets row count
   * @returns Number of rows in the table
   */
  async getRowCount(): Promise<number> {
    return await this.tableRows.count();
  }

  /**
   * Gets all text values from a specific row
   * @param rowIndex - Zero-based row index
   * @returns Array of cell text values
   */
  async getRowData(rowIndex: number): Promise<string[]> {
    const row = this.tableRows.nth(rowIndex);
    const cells = row.locator('td');
    const count = await cells.count();
    const data = [];
    
    for (let i = 0; i < count; i++) {
      const cellText = await cells.nth(i).textContent();
      data.push(cellText?.trim() || '');
    }
    
    return data;
  }

  /**
   * Gets all row data
   * @returns 2D array of all cell values
   */
  async getAllRowsData(): Promise<string[][]> {
    const rowCount = await this.getRowCount();
    const allData = [];
    
    for (let i = 0; i < rowCount; i++) {
      allData.push(await this.getRowData(i));
    }
    
    return allData;
  }

  /**
   * Finds a row by text in a specific column
   * @param columnIndex - Zero-based column index
   * @param text - Text to search for
   * @returns Row index or -1 if not found
   */
  async findRowByColumnText(columnIndex: number, text: string): Promise<number> {
    const rowCount = await this.getRowCount();
    
    for (let i = 0; i < rowCount; i++) {
      const rowData = await this.getRowData(i);
      if (rowData[columnIndex] === text) {
        return i;
      }
    }
    
    return -1;
  }

  /**
   * Clicks on a cell at specific coordinates
   * @param rowIndex - Zero-based row index
   * @param columnIndex - Zero-based column index
   */
  async clickCell(rowIndex: number, columnIndex: number): Promise<void> {
    await this.tableRows.nth(rowIndex).locator('td').nth(columnIndex).click();
  }

  /**
   * Sorts table by clicking on a column header
   * @param columnIndex - Zero-based column index
   */
  async sortByColumn(columnIndex: number): Promise<void> {
    await this.tableHeaders.nth(columnIndex).click();
    logger.info(`Sorting table by column ${columnIndex}`);
  }

  /**
   * Searches for text in the table search box
   * @param text - Text to search for
   */
  async search(text: string): Promise<void> {
    if (await this.searchBox.count() > 0) {
      await this.searchBox.clear();
      await this.searchBox.fill(text);
      await this.page.keyboard.press('Enter');
      logger.info(`Searching table for: ${text}`);
      
      // Wait for search results to appear
      await this.page.waitForLoadState('networkidle');
    } else {
      logger.warn('Search box not found for this table');
    }
  }

  /**
   * Paginates to the next page
   * @returns True if successful, false if already on last page
   */
  async nextPage(): Promise<boolean> {
    const nextButton = this.paginationControls.locator('button:has-text("Next")');
    
    if (await nextButton.count() > 0 && !(await nextButton.isDisabled())) {
      await nextButton.click();
      logger.info('Navigating to next page in table');
      await this.page.waitForLoadState('networkidle');
      return true;
    }
    
    return false;
  }

  /**
   * Paginates to the previous page
   * @returns True if successful, false if already on first page
   */
  async previousPage(): Promise<boolean> {
    const prevButton = this.paginationControls.locator('button:has-text("Previous")');
    
    if (await prevButton.count() > 0 && !(await prevButton.isDisabled())) {
      await prevButton.click();
      logger.info('Navigating to previous page in table');
      await this.page.waitForLoadState('networkidle');
      return true;
    }
    
    return false;
  }
} 