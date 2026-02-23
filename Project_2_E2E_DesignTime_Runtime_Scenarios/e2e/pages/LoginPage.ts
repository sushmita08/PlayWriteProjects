import { Page } from '@playwright/test';
import { getEnv } from '@e2e/config/env';
import logger from '@e2e/utils/logger';

const env = getEnv();

export class LoginPage {
  private readonly page: Page;

  // Selectors
  private readonly userIdInput = 'input[id="userid"]';
  private readonly passwordInput = 'input[id="password"]';
  private readonly loginButton = 'button[data-testid="login-button"]';
  private readonly errorMessage = '[data-testid="error-message"]';
  private readonly welcomeMessage = '[data-testid="domain-name"]';
  private readonly userAvatar = '[data-testid="user-avatar"]';
  private readonly myProfileButton = '[data-testid="my-profile"]';
  private readonly emailInput = 'input#email';
  private readonly closeProfileButton = '[data-testid="close-profile"]';

  constructor(page: Page) {
    if (!page) {
      throw new Error('Page instance is undefined in LoginPage constructor');
    }
    this.page = page;
  }

  async visit() {
    await this.page.goto(env.baseURL);
    logger.info(`Navigated to ${env.baseURL}`);
  }

  async fillUsername(username: string) {
    if (!username) {
      logger.error("Username is undefined before filling input field");
      throw new Error("Username is required.");
    }
    await this.page.fill(this.userIdInput, username);
    logger.info(`Entered username: ${username}`);
  }

  async fillPassword(password: string) {
    if (!password) {
      logger.error("Password is undefined before filling input field");
      throw new Error("Password is required.");
    }
    await this.page.fill(this.passwordInput, password);
    logger.info("Entered password.");
  }

  async clickLogin() {
    await this.page.click(this.loginButton);
    logger.info("Clicked login button.");
  }

  async getErrorMessage() {
    const element = await this.page.waitForSelector(this.errorMessage);
    return element.textContent();
  }

  async getWelcomeMessage() {
    const element = await this.page.waitForSelector(this.welcomeMessage);
    return element.textContent();
  }

  async clickUserAvatar() {
    await this.page.click(this.userAvatar);
    logger.info("Clicked User Avatar.");
  }

  async clickMyProfile() {
    await this.page.click(this.myProfileButton);
    logger.info("Clicked MyProfile");
  }

  async closeProfilePopup() {
    await this.page.click(this.closeProfileButton);
    logger.info("Clicked MyProfile");
  }

  async login(username: string, password: string): Promise<boolean> {
    await this.visit();
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();

    try {
      await this.getWelcomeMessage();
      logger.info('Login successful.');
      return true;
    } catch (error) {
      logger.error(`Login failed: ${(error as Error).message}`);
      return false;
    }
  }

  async openUserProfile(): Promise<void> {
    await this.page.click(this.userAvatar);
    await this.page.click(this.myProfileButton);
  }

  async getProfileEmail(): Promise<string | null> {
    const input = await this.page.locator(this.emailInput);
    return input.inputValue();
  }
}
