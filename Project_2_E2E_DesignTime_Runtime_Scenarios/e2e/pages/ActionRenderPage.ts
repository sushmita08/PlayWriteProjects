import logger from '../utils/logger';
import { Page } from '@playwright/test';
import { getEnv } from '../config/env';
import { generateRandomValue } from '../utils/miscellaneous';
import testSuite from '@e2e/fixtures/testData/uat/testSuite.json' assert { type: 'json' };

let wsBannerData: any;
let eventData: any;
const loadTimeout: number = testSuite.globalSettings.waitTimeout;
const scheduleExperienceTimeout: number = testSuite.globalSettings.scheduleExperienceTimeout;//1min
const userRoundTripTime: number[] = [];


export class ActionRenderPage {
    private readonly page: Page;
    private readonly env = getEnv();
    public userId: string;
    public startTime: number;
    public endTime: number;
    private readonly selectors = {
        trafficSource: '#trafficSource',
        testItButton: 'button[onclick="simulateTraffic()"]',
        homeLogo: 'img[alt="Session AI Demo Store"]',
        productCard: '#card1',
        productColor: '.productColour',
        cartCount: '#cartCount',
        applyOfferButton: '.si-offer-btn',
        userLoginButton: '#signIn',
        customReferrer: '#referrerInput',
        pillBoxBannerText: '.si-msg1.si-fx-center'
    };

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Selects a referer from the dropdown.
     */
    async selectReferer(referer: string): Promise<void> {
        await this.page.locator(this.selectors.trafficSource).selectOption(referer);
        }

    async enterCustomReferrer(referrer: string): Promise<void> {
        await this.page.locator(this.selectors.customReferrer).fill(referrer);
    }

    /**
     * Clicks the 'Test It' button and waits for navigation.
     */
    async testItButtonClick(): Promise<void> {
        await this.page.locator(this.selectors.testItButton).click();
        logger.info(`Redirected to: ${this.page.url()}`);
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(loadTimeout);
    }

    /**
     * Loads the website and waits for it to be ready.
     */
    async loadWebsite(): Promise<void> {
        await this.page.goto(`${this.env.webAppURL}`, {
            timeout: 30000,
            waitUntil: 'networkidle'
        });
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Adds API key and NS info to localStorage and sets up WebSocket listener.
     */
    async addAPIKeyAndNSInfo(): Promise<void> {
        const currentUrl = this.page.url();
        logger.info(`Current URL: ${currentUrl}`);

        await this.page.evaluate(({ apiKey, nsInfo }) => {
            localStorage.setItem('APIKey', apiKey);
            localStorage.setItem('NSInfo', nsInfo);
        }, { apiKey: this.env.apiKey, nsInfo: this.env.nsInfo });

        logger.info('Successfully stored credentials in localStorage');
        this.addEventListner();
        this.addWSListener();
    }

    /**
     * Adds a WebSocket listener to capture banner data.
     */
    private addWSListener(): void {
        this.page.on('websocket', ws => {
            ws.on('framereceived', frame => {
                const payloadStr = typeof frame.payload === 'string'
                    ? frame.payload
                    : Buffer.isBuffer(frame.payload)
                        ? frame.payload.toString()
                        : '';
                if (payloadStr.includes('message')) {
                    wsBannerData = payloadStr;
                }
            });
        });
    }

    /**
     * Returns the last received WebSocket banner data.
     */
    async getWSBannerData(): Promise<string | undefined> {
        return wsBannerData;
    }

    /**
     * Adds an event listener to capture event data.
     */
    private addEventListner(): void {
        this.page.on('request', (request) => {
            const url = request.url();
            if (url.includes('/event')) {
                eventData = request.postData();
            }
          });
    }

    /**
     * Returns the last received event data.
     */
    async getEventData(): Promise<string | undefined> {
        return eventData;
    }
    /**
     * Clicks the landing page link and reloads API key and NS info.
     */
    async clickOnLandingPage(): Promise<void> {
        await this.page.locator('a[href="index.html"]').click();
        await this.page.waitForLoadState('networkidle');
        await this.addAPIKeyAndNSInfo();
    }

    async closeClickOnPopupBanner(): Promise<void> {
        await this.page.locator('//div[@class="si-pos-relative si-container si-cols-nowrap-around si-fx-center si-cols-spacing si-anim-fade-center ?{cls}"]//div[@class="si-close-btn-container"]').click();
        await this.page.waitForTimeout(loadTimeout);
    }

    /**
     * Clicks the close button on the pill box banner.
     */
    async closeClickOnPillBox(): Promise<void> {
        await this.page.locator('(//div[@class="si-close-btn-container"])[1]').click();
        await this.page.waitForTimeout(loadTimeout);
    }

    async applyOffer(): Promise<void> {
        await this.page.locator(this.selectors.applyOfferButton).click();
        await this.page.waitForTimeout(loadTimeout);
    }

    async userLogin(id?: string): Promise<void> {
        logger.info('Starting user login process...');
        this.page.once('dialog', async (dialog) => {
            logger.info('Dialog detected, type:', dialog.type());
            // Accept with input value
            if(id){
                logger.info('Using provided ID:', id);
                await dialog.accept(id);
            }else{
                this.userId = generateRandomValue(5);
                logger.info('Generated new userId:', this.userId);
                await dialog.accept(this.userId);
            }
        });
        await this.page.locator(this.selectors.userLoginButton).click();
        await this.page.waitForTimeout(loadTimeout);
        logger.info('Login process completed');
    }

    async scheduleExperience(): Promise<void> {
        await this.page.waitForTimeout(scheduleExperienceTimeout);
    }

    async fetchPillBoxOfferText(): Promise<string> {
        return this.page.locator(this.selectors.pillBoxBannerText).innerText();
    }

    async storeStartTime(): Promise<void> {
        this.startTime = Date.now();
    }

    async storeEndTime(): Promise<void> {
        this.endTime = Date.now();
    }

    async getRoundTripTime(): Promise<number> {
        const roundTripTime = (this.endTime - this.startTime) - loadTimeout;
        userRoundTripTime.push(roundTripTime);
        return roundTripTime;
    }
    async calculateRoundTripAverageTime(): Promise<number> {

        if (userRoundTripTime.length > 0) {
            const averageTime = userRoundTripTime.reduce((sum, time) => sum + time, 0) / userRoundTripTime.length;
            logger.info(`Average round trip time across ${userRoundTripTime.length} users: ${averageTime.toFixed(2)}ms`);
            logger.info(`Individual round trip times: ${userRoundTripTime.join(', ')}ms`);
            return averageTime;
        }
        return 0;
    }

    async clearLocalStorageAndReload(): Promise<void> {
        await this.page.evaluate(() => {
            localStorage.clear();
        });
        await this.page.reload();
    }
}