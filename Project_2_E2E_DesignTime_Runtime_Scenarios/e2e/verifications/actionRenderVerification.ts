/**
 * Action Render verification utilities
 */
import { Page } from '@playwright/test';
import logger from '../utils/logger';
import { ActionRenderPage } from '../pages/ActionRenderPage';
import testSuite from '@e2e/fixtures/testData/uat/testSuite.json' assert { type: 'json' };

/**
 * Verifies that an action rendered or not
 */
const loadTimeout: number = testSuite.globalSettings.waitTimeout;


export async function verifyPillBoxBanner(page: Page){
    await page.waitForTimeout(loadTimeout);
    const banner = await page.locator('[data-si-stp="1"]').count();
    if(banner > 0){
        return true;
    }else{
        return false;
    }
}

export async function verifyPopupBannerOnClickOfPillBox(page: Page){
    if(await verifyPillBoxBanner(page)){
        await page.evaluate(() => {
            window.scrollTo(0, 1000);
        });
        await page.waitForSelector('.si-stp1 .si-container', { state: 'visible' });   
        
        // Check if we're on mobile device by viewport size
        const viewport = page.viewportSize();
        const isMobile = viewport && viewport.width < 768;
        
        if (isMobile) {
            // For mobile devices, use force click and wait longer
            await page.waitForTimeout(1000);
            await page.locator('.si-stp1 .si-container').first().click({ force: true, timeout: 10000 });
        } else {
            // For desktop devices, use regular click
            await page.locator('.si-stp1 .si-container').first().click();
        }
    }
    await page.waitForTimeout(loadTimeout);
    const banner = await page.locator('[data-si-stp="2"]').count();
    if(banner > 0){
        logger.info('Popup banner found');
        return true;
    }else{
        logger.info('Popup banner not found');
        return false;
    }
}

export async function verifyTestOrControlGroup(page: Page){
    await page.waitForTimeout(loadTimeout);
    const actionRenderPage = new ActionRenderPage(page);
    const wsBannerData = await actionRenderPage.getWSBannerData();
    if (wsBannerData) {
        const parsed = JSON.parse(wsBannerData);
        const message = parsed.message;
        const type = parsed.type;
        if (message == 'z1Control' && type == 'raw') {
            return "control";
        } else if (message.includes('html') && type == "banner") {
            return "test";
        }
    }
}