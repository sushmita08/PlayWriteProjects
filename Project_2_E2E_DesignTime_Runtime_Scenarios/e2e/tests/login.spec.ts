import { test, expect } from '@e2e/fixtures/testSetup';
import { getEnv } from '@e2e/config/env';
import { LoginPage } from '@e2e/pages/LoginPage';

const env = getEnv();

test.describe('Login Page Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await page.goto(env.baseURL);
  });

  test('should login with valid credentials', async ({ page }) => {
    await loginPage.login(env.username, env.password);
    await page.waitForURL('**/dashboard');
    expect(await loginPage.getWelcomeMessage()).toBeTruthy();
  });
  
  test('should validate user profile details', async ({ page }) => {
    await loginPage.login(env.username, env.password);
    await loginPage.openUserProfile();

    // Validate profile information
    expect(await loginPage.getProfileEmail()).toBe(env.username);
    
    await loginPage.closeProfilePopup();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await loginPage.login('invalid@example.com', 'wrongpassword');
    expect(await loginPage.getErrorMessage()).toContain('Failed to login');
  });
});
