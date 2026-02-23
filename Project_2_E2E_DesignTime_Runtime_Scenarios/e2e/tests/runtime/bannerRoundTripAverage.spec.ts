import { test, expect } from '../../fixtures/testSetup';
import { createBannerExperience, BannerExperienceConfig } from '../../steps/createBannerExperience';
import logger from '../../utils/logger';
import { ActionVariationConfig } from '@e2e/actions/design-time/configureBanner';
import { ActionRenderPage } from '../../pages/ActionRenderPage';
import { WebsiteNavigationAndClicksPage } from '../../pages/websiteNavigationAndClicksPage';
import { verifyPillBoxBanner, verifyTestOrControlGroup } from '../../verifications/actionRenderVerification';
import { TearDownActions } from '@e2e/actions/design-time/tearDown';
import testSuite from '@e2e/fixtures/testData/uat/testSuite.json' assert { type: 'json' };
import { ExperienceSettings } from '@e2e/actions/design-time/configureBanner';
import { browserConfig } from '@e2e/utils/browser-config';
import { storageStatePath } from '@e2e/config/config';


let experienceName: string;
test.describe.serial(testSuite.usecases.BRT1.description, () => {
    test.afterAll(async () => {
        const browser = await browserConfig.launchForAfterAll();
        const context = await browser.newContext({ storageState: storageStatePath });
        const page = await context.newPage();

        try {
            const tearDown = new TearDownActions(page);
            await tearDown.deleteExperienceByName(testSuite.usecases.BRT1.experienceName);
            await tearDown.deleteTriggerByName(testSuite.usecases.BRT1.triggerName);
            await tearDown.deleteAudienceByName(testSuite.usecases.BRT1.triggerName);
        } catch (error) {
            logger.info('Cleanup failed:', error);
        } finally {
            await context.close();
            await browser.close();
        }
    });
    test('Create & Publish Experience', async ({ authenticatedPage }) => {
        try {
            logger.info('Starting UC1 execution');

            // Create variation configuration
            const variation: ActionVariationConfig = {
                name: "action1",
                actionType: "Banner",
                deviceConfigs: [{
                    deviceType: "Desktop",
                    bannerConfig: {
                        containerConfig: {
                            backgroundColor: '#f5f5f5',
                            borderColor: '#dddddd',
                            borderWidth: '2',
                            borderRadius: '8'
                        },
                        textConfig: {
                            text: 'Runtime Verification',
                            textColor: '#333333',
                            fontSize: '24'
                        }
                    },
                    settings: {
                        renderFrequency: testSuite.usecases.BRT1.renderFrequency,
                        offer: testSuite.usecases.BRT1.offer
                    }
                }]
            };

            // Create experience settings
            const experienceSettings: ExperienceSettings = {
                allocation: "0"
            };

            // Create experience configuration
            const experienceConfig: BannerExperienceConfig = {
                baseConfig: {
                    name: testSuite.usecases.BRT1.experienceName,
                    audience: {
                        name: testSuite.usecases.BRT1.audienceName,
                        createNew: false
                    },
                    trigger: {
                        name: testSuite.usecases.BRT1.triggerName,
                        createNew: true,
                        type: 'page',
                        typeConfigs: {
                            pageType: {
                                includePages: testSuite.usecases.BRT1.includedPages
                            }
                        }
                    }
                },
                variations: [variation],
                experienceSettings,
                scheduleConfig: {
                    cooldownPeriod: {
                        triggerEvent: 'Offer is issued',
                        value: '2',
                        unit: 'Days'
                    }
                },
                verifyPublished: true
            };

            const result = await createBannerExperience(authenticatedPage, experienceConfig);

            experienceName = result.experienceName;
            logger.info(`Test experience "${experienceName}" created for runtime verification`);
            await expect(true).toBeTruthy();
        } catch (error) {
            logger.error('Failed to create experience:', error);
            throw error;
        }
    });

    for (let i = 1; i <= testSuite.usecases.BRT1.users; i++) {

        test(`Verify average round trip time for user ${i}`, async ({ page }) => {

            const actionRenderPage = new ActionRenderPage(page);
            const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

            await test.step('Load the site and Add APIkey and NS info', async () => {
                await actionRenderPage.loadWebsite();
                await actionRenderPage.addAPIKeyAndNSInfo();
                await actionRenderPage.selectReferer(testSuite.usecases.BRT1.referrer);
                await actionRenderPage.testItButtonClick();
            })

            await test.step('Peform 5 clicks on the website', async () => {
                await websiteNavigationAndClicksPage.viewCategoryClick("Kids");
                await websiteNavigationAndClicksPage.viewHomeClick();
                await websiteNavigationAndClicksPage.searchClick("Hat");
                await websiteNavigationAndClicksPage.viewProductClick();
            });

            await test.step('Verify test group', async () => {
                const group = await verifyTestOrControlGroup(page);
                expect(group).toBe("test");

                // Capture start time after test group verification
                await actionRenderPage.storeStartTime();
            });

            await test.step('Verify banner is rendered', async () => {
                const banner = await verifyPillBoxBanner(page);
                expect(banner).toBe(true);

                // Capture end time after banner verification and calculate round trip time
                await actionRenderPage.storeEndTime();
                const roundTripTime = await actionRenderPage.getRoundTripTime();
                logger.info(`User ${i} round trip time: ${roundTripTime}ms`);
            });
        });
    }
    test('Calculate average round trip time', async ({ page }) => {
        const actionRenderPage = new ActionRenderPage(page);
        const averageTime = await actionRenderPage.calculateRoundTripAverageTime();
        expect(averageTime).toBeLessThan(testSuite.usecases.BRT1.maxRoundTripAverageTime);
    });

});