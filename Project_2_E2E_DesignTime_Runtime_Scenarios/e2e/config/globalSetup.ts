import { chromium } from "@playwright/test";
import { getEnv } from "@e2e/config/env";
import { storageStatePath, ensureTestDataDir } from "@e2e/config/config";
import fs from "fs";
import logger from "@e2e/utils/logger";

async function globalSetup() {
    logger.info("🚀 Starting global setup...");
    ensureTestDataDir(); // Ensure test-data directory exists

    const browser = await chromium.launch();
    const page = await browser.newPage();

    try {
        const env = getEnv();

        // Navigate to login page
        logger.info(`🌍 Navigating to login page: ${env.loginURL}`);
        await page.goto(env.loginURL, { timeout: 15000 });

        // Perform login
        logger.info("🔑 Logging in...");
        await page.fill('input[id="userid"]', env.username);
        await page.fill('input[id="password"]', env.password);
        await page.click('button[data-testid="login-button"]');

        // Wait for successful login
        logger.info("⏳ Waiting for successful login...");
        const isLoggedIn = await page.waitForSelector('h6[data-testid="domain-name"]', {
            timeout: 10000
        }).catch(() => null);

        if (!isLoggedIn) {
            throw new Error('Login failed during global setup - domain name selector not found');
        }

        // Save authentication state
        logger.info("💾 Saving authentication state...");
        await page.context().storageState({ path: storageStatePath });
        logger.info("✅ Authentication state saved successfully");

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        logger.error('❌ Global setup failed:', errorMessage);
        throw error; // Re-throw to ensure the setup is marked as failed
    } finally {
        await browser.close();
        logger.info("🏁 Global setup completed");
    }
}

export default globalSetup;
