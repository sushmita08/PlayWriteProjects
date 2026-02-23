import { test as base, expect, Page, BrowserContext } from '@playwright/test';
import { LoginPage } from '@e2e/pages/LoginPage';
import { storageStatePath, ensureTestDataDir } from "@e2e/config/config";
import { getEnv } from '@e2e/config/env';
import logger from '@e2e/utils/logger';
import fs from "fs";

ensureTestDataDir(); // Ensure test-data directory exists

const env = getEnv();
if (!env.baseURL) {
    throw new Error("ERROR: baseURL is not defined. Check your environment configuration.");
}

export { expect };

export const test = base.extend<{ loginPage: LoginPage; authenticatedPage: Page; context: BrowserContext }>({

    loginPage: async ({ page }, use) => {
        logger.info("🔹 Navigating to Login Page...");
        const loginPage = new LoginPage(page);

        await loginPage.visit();
        await use(loginPage);
    },

    context: async ({ browser }, use) => {
        if (!fs.existsSync(storageStatePath)) {
            throw new Error("ERROR: storageState file does not exist. Run globalSetup first.");
        }

        logger.info("🔹 Creating persistent browser context with storage state...");
        const context = await browser.newContext({ storageState: storageStatePath });

        await use(context);
        await context.close();  // Clean up after all tests
    },

    authenticatedPage: async ({ context }, use) => {
        const page = await context.newPage();
        logger.info(`🌍 Navigating to ${env.baseURL} with existing session...`);
        await page.goto(env.baseURL);

        await use(page);
        await page.close();
    }
});
