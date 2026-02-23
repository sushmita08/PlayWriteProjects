import { Page, Locator } from '@playwright/test';
import logger from '@e2e/utils/logger';

/**
 * Header component for interacting with the application header
 * Can be used across different pages where the header appears
 */
export class Header {
  readonly page: Page;
  readonly headerContainer: Locator;
  readonly logo: Locator;
  readonly userAvatar: Locator;
  readonly userMenu: Locator;
  readonly profileLink: Locator;
  readonly logoutLink: Locator;
  readonly navigationLinks: Locator;
  readonly notificationBell: Locator;
  readonly searchBox: Locator;

  /**
   * Creates an instance of the Header component
   * @param page - The Playwright page object
   */
  constructor(page: Page) {
    this.page = page;
    this.headerContainer = page.locator('header, .header, [data-testid="app-header"]');
    this.logo = this.headerContainer.locator('.logo, [data-testid="logo"], img[alt*="logo" i]').first();
    this.userAvatar = page.locator('[data-testid="user-avatar"], .user-avatar, .avatar, .profile-button').first();
    this.userMenu = page.locator('[data-testid="user-menu"], .user-menu');
    this.profileLink = page.locator('[data-testid="profile-menu-item"], text=Profile');
    this.logoutLink = page.locator('[data-testid="logout-menu-item"], text=Logout, text=Sign out');
    this.navigationLinks = this.headerContainer.locator('nav a, .nav-links a, .navigation a');
    this.notificationBell = this.headerContainer.locator('[data-testid="notifications"], .notifications, .notification-bell');
    this.searchBox = this.headerContainer.locator('[data-testid="header-search"], .search-box, input[type="search"]');
  }

  /**
   * Clicks on the logo
   */
  async clickLogo(): Promise<void> {
    await this.logo.click();
    logger.info('Clicked on logo in header');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Opens the user menu by clicking on the avatar
   */
  async openUserMenu(): Promise<void> {
    await this.userAvatar.click();
    logger.info('Opened user menu in header');
    
    // Wait for the menu to be visible
    await this.userMenu.waitFor({ state: 'visible' });
  }

  /**
   * Navigates to the user profile page
   */
  async goToProfile(): Promise<void> {
    // Open user menu if it's not already open
    if (!(await this.userMenu.isVisible())) {
      await this.openUserMenu();
    }
    
    await this.profileLink.click();
    logger.info('Navigating to user profile page');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Performs a logout action
   */
  async logout(): Promise<void> {
    // Open user menu if it's not already open
    if (!(await this.userMenu.isVisible())) {
      await this.openUserMenu();
    }
    
    await this.logoutLink.click();
    logger.info('Logging out');
    
    // Wait for the login page or landing page to load
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Gets the current user name from the header
   * @returns The username displayed in the header
   */
  async getUserName(): Promise<string | null> {
    const userNameElement = this.headerContainer.locator('[data-testid="user-name"], .user-name');
    
    if (await userNameElement.count() > 0) {
      return await userNameElement.textContent();
    }
    
    return null;
  }

  /**
   * Navigates to a section using the main navigation
   * @param sectionName - The name of the section to navigate to
   */
  async navigateToSection(sectionName: string): Promise<void> {
    const link = this.navigationLinks.filter({ hasText: sectionName });
    
    if (await link.count() === 0) {
      throw new Error(`Navigation link for "${sectionName}" not found in header`);
    }
    
    await link.click();
    logger.info(`Navigating to section: ${sectionName}`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Opens the notifications panel
   */
  async openNotifications(): Promise<void> {
    if (await this.notificationBell.count() === 0) {
      logger.warn('Notification bell not found in header');
      return;
    }
    
    await this.notificationBell.click();
    logger.info('Opened notifications panel');
    
    // Wait for the notifications panel to be visible
    await this.page.waitForSelector('.notifications-panel, [data-testid="notifications-panel"]', {
      state: 'visible',
      timeout: 5000
    });
  }

  /**
   * Performs a search using the header search box
   * @param searchTerm - The term to search for
   */
  async search(searchTerm: string): Promise<void> {
    if (await this.searchBox.count() === 0) {
      logger.warn('Search box not found in header');
      return;
    }
    
    await this.searchBox.clear();
    await this.searchBox.fill(searchTerm);
    await this.page.keyboard.press('Enter');
    
    logger.info(`Searching for: ${searchTerm}`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verifies if a specific navigation item is active
   * @param sectionName - The name of the section to check
   * @returns True if the section is active, false otherwise
   */
  async isSectionActive(sectionName: string): Promise<boolean> {
    const activeLink = this.navigationLinks.filter({ hasText: sectionName }).locator('.active, [aria-current="page"]');
    return await activeLink.count() > 0;
  }
} 