import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class ExperiencesPage {
  readonly page: Page;
  readonly experienceHeading: Locator;
  readonly createExperienceButton: Locator;
  readonly calendarIcon: Locator;
  readonly thisWeekButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.experienceHeading = page.getByRole('button', { name: 'Experiences' ,exact: true }).first();
    this.createExperienceButton = page.getByRole('button', { name: 'Create Experiences', exact: true }).first();
    this.calendarIcon = page.getByTestId('CalendarMonthIcon');
    this.thisWeekButton = page.getByRole('button', { name: 'This Week' });
  }

  async navigateToExperience() {
    await this.experienceHeading.click();
    logger.info('Navigated to Experiences page.');
  }

  async createExperience() {
    await this.createExperienceButton.click();
    logger.info('Clicked Create Experience button.');
  }

  async openCalendar() {
    await this.calendarIcon.click();
    logger.info('Clicked Calendar icon.');
  }

  async selectThisWeek() {
    await this.thisWeekButton.click();
    logger.info('Selected "This Week" from Calendar.');
  }
  
  async waitForPageToLoad() {
    logger.info('Waiting for Experiences page to load');
    await this.page.waitForSelector('h1, h2, h3, h4, h5, h6', { timeout: 10000 });
    await this.page.waitForLoadState('networkidle');
    logger.info('Experiences page loaded');
  }
}
