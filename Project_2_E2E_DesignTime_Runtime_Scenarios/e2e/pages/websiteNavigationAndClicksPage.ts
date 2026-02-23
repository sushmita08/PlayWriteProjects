import logger from '../utils/logger';
import { APIUtils } from '@e2e/utils/apiUtils';
import { Page } from '@playwright/test';
import { getEnv } from '@e2e/config/env';
import { ActionRenderPage } from './ActionRenderPage';
import testSuite from '@e2e/fixtures/testData/uat/testSuite.json' assert { type: 'json' };


const loadTimeout: number = testSuite.globalSettings.waitTimeout;
let profileId: string;
let z1SessionTrackingId: string;

export class WebsiteNavigationAndClicksPage {
    private readonly page: Page;
    private readonly apiUtils: APIUtils;
    private readonly env = getEnv();
    private readonly selectors = {
        trafficSource: '#trafficSource',
        testItButton: 'button[onclick="simulateTraffic()"]',
        homeLogo: 'img[alt="Session AI Demo Store"]',
        productCard: '#productContainer .cards:nth-child(1)',
        productColor: '.productColour',
        cartCount: '#cartCount',
        addToCart: 'button:has-text("Add To Cart")',
        checkoutButton: '#checkout',
        name: '#name',
        shippingAddress: '#add1',
        shippingNextButton: '#shippingNext',
        billingNextButton: '#billingNext',
        placeOrderButton: '#purchase'
    };

    constructor(page: Page) {
        this.page = page;
        this.apiUtils = new APIUtils(page);
    }


      // Utility Methods
      private async verifyEventRequest(expectedEvent: string): Promise<void> {
        const actionRenderPage = new ActionRenderPage(this.page);
        const rawEventData = await actionRenderPage.getEventData();
        const eventData = rawEventData ? JSON.parse(rawEventData) : null;
        profileId = eventData[0].profileId;
        z1SessionTrackingId = eventData[0].z1_profile.z1SessionTrackingId;
        logger.info("profileId: "+ profileId + ", " + "z1SessionTrackingId: "+z1SessionTrackingId);
        if (eventData && eventData.includes(expectedEvent)) {
            logger.info('🎯 Event request received successfully');
        } else {
            logger.error('🎯 Event request not received');
        }
    }


    // User Journey Methods
    async viewHomeClick(): Promise<void> {
        await this.page.locator(this.selectors.homeLogo).click();
        await this.verifyEventRequest("view_home");
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(loadTimeout);
    }

    async viewProductClick(): Promise<void> {
        const firstProduct = this.page.locator('#productContainer .cards').first();
        await firstProduct.click();
        await this.verifyEventRequest("view_product");
        await this.page.waitForTimeout(loadTimeout);
    }

    async viewSKUClick(index: number): Promise<void> {
        const select = this.page.locator(this.selectors.productColor);
        await select.scrollIntoViewIfNeeded();
        await select.selectOption(index.toString());
        await this.page.waitForLoadState('networkidle');
        await this.verifyEventRequest("view_sku");
        await this.page.waitForTimeout(loadTimeout);
    }

    async viewCartClick(): Promise<void> {
        await this.page.locator(this.selectors.cartCount).click();
        await this.verifyEventRequest("view_cart");
        await this.page.waitForTimeout(loadTimeout);
    }

    async addToCartClick(): Promise<void> {
        await this.page.getByRole('button', { name: 'Add To Cart' }).click();
        await this.verifyEventRequest("add_to_cart");
        await this.page.waitForTimeout(loadTimeout);
    }

    async aboutClick(): Promise<void> {
        await this.page.locator('header[class="section-navbar"] li:nth-child(2)').click();
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(loadTimeout);
    }

    async viewCategoryClick(category: string): Promise<void> {
        await this.page.selectOption('#categories', category);
        await this.verifyEventRequest("view_category");
        await this.page.waitForTimeout(loadTimeout);
    }

    async searchClick(product: string): Promise<void> {
        await this.page.locator('#searchbar').fill(product);
        await this.page.locator('#searchbar').press('Enter');
        await this.verifyEventRequest("search");
        await this.page.waitForTimeout(loadTimeout);
    }

    async checkoutClick(): Promise<void> {
        await this.page.locator(this.selectors.checkoutButton).click();
        await this.page.waitForTimeout(loadTimeout);
    }

    async addShippingAndAddressAndBillingInfo(): Promise<void> {
        await this.page.locator(this.selectors.name).fill("John Doe");
        await this.page.locator(this.selectors.shippingAddress).fill("123 Main St, Anytown, USA");
        await this.page.locator(this.selectors.shippingNextButton).click();
        await this.page.locator(this.selectors.billingNextButton).click();
        await this.page.waitForTimeout(loadTimeout);
    }

    async purchaseClick(): Promise<void> {
        await this.page.locator(this.selectors.placeOrderButton).click();
        await this.verifyEventRequest("purchase");
        await this.page.waitForTimeout(loadTimeout);
    }

    async sessionEndCall(): Promise<void> {
        await this.apiUtils.sessionEnd(z1SessionTrackingId, profileId);
    }

}