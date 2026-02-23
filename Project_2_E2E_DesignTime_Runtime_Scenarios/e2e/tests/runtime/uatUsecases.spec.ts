/**
 * Tests for the Experience design and  execution runtime functionality
 * @tag runtime
 */
import { test, expect } from '../../fixtures/testSetup';
import { createBannerExperience, BannerExperienceConfig } from '../../steps/createBannerExperience';
import logger from '../../utils/logger';
import { ActionVariationConfig } from '@e2e/actions/design-time/configureBanner';
import { ActionRenderPage } from '../../pages/ActionRenderPage';
import { WebsiteNavigationAndClicksPage } from '../../pages/websiteNavigationAndClicksPage';
import { verifyPillBoxBanner, verifyPopupBannerOnClickOfPillBox, verifyTestOrControlGroup } from '../../verifications/actionRenderVerification';
import { TearDownActions } from '@e2e/actions/design-time/tearDown';
import testSuite from '@e2e/fixtures/testData/uat/testSuite.json' assert { type: 'json' };
import { ExperienceSettings } from '@e2e/actions/design-time/configureBanner';
import { prioritizeExperience } from '@e2e/actions/design-time/prioritizeExperience';
import { browserConfig } from '@e2e/utils/browser-config';
import { storageStatePath } from '@e2e/config/config';
import { TargetDeviceType } from '@e2e/config/devices';


let experienceName: string;
test.describe.serial(testSuite.usecases.uc1.description, () => {
  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc1.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc1.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc1.triggerName);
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
            renderFrequency: testSuite.usecases.uc1.renderFrequency,
            offer: testSuite.usecases.uc1.offer
          }
        },
        {deviceType: "Mobile",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#f5f5f5',
              borderColor: '#dddddd',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Runtime Verification-Mobile',
              textColor: '#333333',
              fontSize: '24'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc1.renderFrequency,
            offer: testSuite.usecases.uc1.offer
          }
        }
      ]
      };

      // Create experience settings
      const experienceSettings: ExperienceSettings = {
        allocation: "0"
      };

      // Create experience configuration
      const experienceConfig: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc1.experienceName,
          audience: {
            name: testSuite.usecases.uc1.audienceName,
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc1.triggerName,
            createNew: true,
            type: 'page',
            typeConfigs: {
              pageType: {
                includePages: testSuite.usecases.uc1.includedPages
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

  test('Verify action render with render frequency configuration and included/excluded pages - DesktopWeb', async ({ page }) => {

    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc1.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Kids");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.searchClick("Hat");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on excluded page', async () => {
      await websiteNavigationAndClicksPage.viewCartClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on included page with exhausted render frequency', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });

  test('Verify action render with render frequency configuration and included/excluded pages - MobileWeb', async ({ browser }) => {

    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();

    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc1.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Kids");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.searchClick("Hat");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on excluded page', async () => {
      await websiteNavigationAndClicksPage.viewCartClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on included page with exhausted render frequency', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });

});

test.describe.serial(testSuite.usecases.uc2.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc2.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc2.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc2.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC2 execution');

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
              fontSize: '20'  // Smaller font for mobile
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc2.renderFrequency,
            closeThreshold: testSuite.usecases.uc2.closeThreshold,
            offer: testSuite.usecases.uc2.offer
          }
        },
        {
          deviceType: "Mobile",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#f5f5f5',
              borderColor: '#dddddd',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Runtime Verification-Mobile',
              textColor: '#333333',
              fontSize: '20'  // Smaller font for mobile
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc2.renderFrequency,
            closeThreshold: testSuite.usecases.uc2.closeThreshold,
            offer: testSuite.usecases.uc2.offer
          }
        }
      ]
      };

      // Create experience configuration
      const experienceConfig: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc2.experienceName,
          audience: {
            name: testSuite.usecases.uc2.audienceName,
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc2.triggerName,
            createNew: true,
            type: 'page',
            typeConfigs: {
              pageType: {
                includePages: testSuite.usecases.uc2.includedPages,
                excludeUrls: testSuite.usecases.uc2.excludeUrls
              }
            }
          }
        },
        variations: [variation],
        experienceSettings: {
          allocation: "0"
        },
        scheduleConfig: {
          cooldownPeriod: {
            triggerEvent: 'Offer is issued',
            value: '1',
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

  test('Verify action render with render frequency configuration and included/excluded pages - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc2.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify banner is rendered on included page', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on excluded url', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.aboutClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step('Verify close click on pill box', async () => {
      await actionRenderPage.closeClickOnPillBox();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency but close threshold is exhausted', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

  });

  test('Verify action render with render frequency configuration and included/excluded pages - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();

    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc2.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify banner is rendered on included page', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is not rendered on excluded url', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.aboutClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step('Verify close click on pill box', async () => {
      await actionRenderPage.closeClickOnPillBox();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency but close threshold is exhausted', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

  });
});

test.describe.serial(testSuite.usecases.uc3.description, () => {


  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc3.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc3.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc3.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC3 execution');

      const result = await createBannerExperience(
        authenticatedPage,
        {
          baseConfig: {
            name: testSuite.usecases.uc3.experienceName,
            audience: {
              name: testSuite.usecases.uc3.audienceName,
              createNew: false
            },
            trigger: {
              name: testSuite.usecases.uc3.triggerName,
              createNew: true,
              types: ['page', 'prediction'],
              typeConfigs: {
                pageType: {
                  includePages: testSuite.usecases.uc3.includedPages
                },
                prediction: {
                  labels: ['Highly likely to buy', 'On the fence']
                }
              }
            }
          },
          variations: [{
            name: "action1",
            actionType: "Banner",
            deviceConfigs: [{  // Single device config
              deviceType: "Desktop",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc3.renderFrequency,
                offer: testSuite.usecases.uc3.offer
              }
            },
          {
            deviceType: "Mobile",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc3.renderFrequency,
                offer: testSuite.usecases.uc3.offer
              }
            }]
          }],
          experienceSettings: {
            allocation: "0"
          },
          scheduleConfig: {
            cooldownPeriod: {
              triggerEvent: 'Offer is issued',
              value: '2',
              unit: 'Days'
            }
          },
          verifyPublished: true
        }
      );

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for runtime verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify offer shown to user who visited social media and purchase made in that session after the offer is shown atleast once - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc3.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step("Make a purchase in that session", async () => {
      await websiteNavigationAndClicksPage.viewCartClick();
      await websiteNavigationAndClicksPage.checkoutClick();
      await websiteNavigationAndClicksPage.addShippingAndAddressAndBillingInfo();
      await websiteNavigationAndClicksPage.purchaseClick();
    });

    await test.step('Verify banner is not rendered after purchase', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });

  test('Verify offer shown to user who visited social media and purchase made in that session after the offer is shown atleast once - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();

    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc3.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step("Make a purchase in that session", async () => {
      await websiteNavigationAndClicksPage.viewCartClick();
      await websiteNavigationAndClicksPage.checkoutClick();
      await websiteNavigationAndClicksPage.addShippingAndAddressAndBillingInfo();
      await websiteNavigationAndClicksPage.purchaseClick();
    });

    await test.step('Verify banner is not rendered after purchase', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });
});

test.describe.serial(testSuite.usecases.uc4.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc4.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc4.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc4.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC4 execution');

      const result = await createBannerExperience(
        authenticatedPage,
        {
          baseConfig: {
            name: testSuite.usecases.uc4.experienceName,
            audience: {
              name: testSuite.usecases.uc4.audienceName,
              createNew: false
            },
            trigger: {
              name: testSuite.usecases.uc4.triggerName,
              createNew: true,
              types: ['page', 'userActivity'],
              typeConfigs: {
                pageType: {
                  includePages: testSuite.usecases.uc4.includedPages
                },
                userActivity: {
                  matchType: 'all',
                  conditions: [
                    {
                      field: 'viewed Home',
                      operator: 'At least',
                      value: 1
                    },
                    {
                      field: 'viewed product details',
                      operator: 'At least',
                      value: 1,
                      attributes: [
                        {
                          field: 'logged_in',
                          operator: 'equals ignore case',
                          value: 'y'
                        }
                      ]
                    }
                  ]
                }
              }
            }
          },
          variations: [{
            name: "action1",
            actionType: "Banner",
            deviceConfigs: [{  // Single device config
              deviceType: "Desktop",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc4.renderFrequency,
                offer: testSuite.usecases.uc4.offer
              }
            },
          {
            deviceType: "Mobile",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc4.renderFrequency,
                offer: testSuite.usecases.uc4.offer
              }
            }]
          }],
          experienceSettings: {
            allocation: "0"
          },
          scheduleConfig: {
            cooldownPeriod: {
              triggerEvent: 'Offer is issued',
              value: '2',
              unit: 'Days'
            }
          },
          verifyPublished: true
        }
      );

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for runtime verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify offer for logged-in users and apply offer is clicked on the banner - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc4.referrer);
      await actionRenderPage.testItButtonClick();
      await actionRenderPage.userLogin();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step('Verify popup banner is rendered', async () => {
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(true);
    });

    await test.step('Verify popup banner is vanished after clicking on Apply Offer button', async () => {
      await actionRenderPage.applyOffer();
      await page.waitForTimeout(2000);
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(false);
    });

    await test.step('Verify banner is not rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });

  test('Verify offer for logged-in users and apply offer is clicked on the banner - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Organic Search Google', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc4.referrer);
      await actionRenderPage.testItButtonClick();
      await actionRenderPage.userLogin();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");

    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
    await test.step('Verify popup banner is rendered', async () => {
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(true);
    });

    await test.step('Verify popup banner is vanished after clicking on Apply Offer button', async () => {
      await actionRenderPage.applyOffer();
      await page.waitForTimeout(2000);
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(false);
    });

    await test.step('Verify banner is not rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });
  });
});

test.describe.serial(testSuite.usecases.uc5.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc5.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc5.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc5.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC5 execution');

      const result = await createBannerExperience(
        authenticatedPage,
        {
          baseConfig: {
            name: testSuite.usecases.uc5.experienceName,
            audience: {
              name: testSuite.usecases.uc5.audienceName,
              createNew: false
            },
            trigger: {
              name: testSuite.usecases.uc5.triggerName,
              createNew: true,
              types: ['page'],
              typeConfigs: {
                pageType: {
                  includePages: testSuite.usecases.uc5.includedPages
                }
              }
            }
          },
          variations: [{
            name: "action1",
            actionType: "Banner",
            deviceConfigs: [{  // Single device config
              deviceType: "Desktop",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc5.renderFrequency,
                offer: testSuite.usecases.uc5.offer
              }
            },
          {
            deviceType: "Mobile",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc5.renderFrequency,
                offer: testSuite.usecases.uc5.offer
              }
            }]
          }],
          experienceSettings: {
            allocation: "0"
          },
          scheduleConfig: {
            cooldownPeriod: {
              triggerEvent: 'Offer is issued',
              value: '1',
              unit: 'Days'
            }
          },
          verifyPublished: true
        }
      );

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for runtime verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify banner is rendered for Different Referrers and Catalog - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Verify banner is rendered for Organic Search', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[0]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Google Ads', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[1]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Social Media', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[2]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Kids");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Catalog along with other referrers', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[0]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Kids");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });


    await test.step('Verify banner is rendered for Other Links', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[3]);
      await actionRenderPage.enterCustomReferrer(testSuite.usecases.uc5.referrerLink);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("New");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });

  test('Verify banner is rendered for Different Referrers and Catalog - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Verify banner is rendered for Organic Search', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[0]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Google Ads', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[1]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Social Media', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[2]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Catalog along with other referrers', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[0]);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered for Other Links', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc5.referrer[3]);
      await actionRenderPage.enterCustomReferrer(testSuite.usecases.uc5.referrerLink);
      await actionRenderPage.testItButtonClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });

});

test.describe.serial(testSuite.usecases.uc6.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc6.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc6.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc6.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC6 execution');

      const result = await createBannerExperience(
        authenticatedPage,
        {
          baseConfig: {
            name: testSuite.usecases.uc6.experienceName,
            audience: {
              name: testSuite.usecases.uc6.audienceName,
              createNew: false
            },
            trigger: {
              name: testSuite.usecases.uc6.triggerName,
              createNew: true,
              types: ['page'],
              typeConfigs: {
                pageType: {
                  includePages: testSuite.usecases.uc6.includedPages
                }
              }
            }
          },
          variations: [{
            name: "action1",
            actionType: "Banner",
            deviceConfigs: [{  // Single device config
              deviceType: "Desktop",
              bannerConfig: {
                textConfig: {
                  text: 'Special Offer for You!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc6.renderFrequency,
                offer: testSuite.usecases.uc6.offer
              }
            },
          {deviceType: "Mobile",
            bannerConfig: {
              textConfig: {
                text: 'Special Offer for You!',
                textColor: '#333333',
                fontSize: '24'
              },
              buttonConfig: {
                text: 'Get Discount',
                backgroundColor: '#0066cc',
                textColor: '#ffffff',
                borderRadius: '4'
              }
            },
            settings: {
              renderFrequency: testSuite.usecases.uc6.renderFrequency,
              offer: testSuite.usecases.uc6.offer
            }
          }]
          }],
          experienceSettings: {
            allocation: "0"
          },
          scheduleConfig: {
            cooldownPeriod: {
              triggerEvent: 'Offer is issued',
              value: '4',
              unit: 'Days'
            }
          },
          verifyPublished: true
        }
      );

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for runtime verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify banner after purchase made before EPP Score - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Desktop', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc6.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewCartClick();
      await websiteNavigationAndClicksPage.checkoutClick();
      await websiteNavigationAndClicksPage.addShippingAndAddressAndBillingInfo();
      await websiteNavigationAndClicksPage.purchaseClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });

  test('Verify banner after purchase made before EPP Score - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Desktop', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc6.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewCartClick();
      await websiteNavigationAndClicksPage.checkoutClick();
      await websiteNavigationAndClicksPage.addShippingAndAddressAndBillingInfo();
      await websiteNavigationAndClicksPage.purchaseClick();
    });

    await test.step('Verify banner is rendered', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify banner is rendered on included page with remaining render frequency', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });
});

test.describe.serial(testSuite.usecases.uc7.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc7.experienceName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC7 execution');

      // Create a date 2 minutes in the future
      const THREE_MINUTES_IN_MS = 3 * 60 * 1000;
      const futureDate = new Date(Date.now() + THREE_MINUTES_IN_MS);
      const formattedDate = futureDate.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      console.log("Current time is", new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }));
      console.log("Future time is", formattedDate);
      const result = await createBannerExperience(authenticatedPage, {
        baseConfig: {
          name: testSuite.usecases.uc7.experienceName,
          audience: {
            name: testSuite.usecases.uc7.audienceName,
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc7.triggerName,
            createNew: false,
          }
        },
        variations: [{
          name: "action1",
          actionType: "Banner",
          deviceConfigs: [{  // Single device config
            deviceType: "Desktop",
            bannerConfig: {
              textConfig: {
                text: 'Special Offer for You!',
                textColor: '#333333',
                fontSize: '24'
              },
              buttonConfig: {
                text: 'Get Discount',
                backgroundColor: '#0066cc',
                textColor: '#ffffff',
                borderRadius: '4'
              }
            },
            settings: {
              renderFrequency: testSuite.usecases.uc7.renderFrequency,
              offer: testSuite.usecases.uc7.offer
            }
          },
        {
          deviceType: "Mobile",
            bannerConfig: {
              textConfig: {
                text: 'Special Offer for You!',
                textColor: '#333333',
                fontSize: '24'
              },
              buttonConfig: {
                text: 'Get Discount',
                backgroundColor: '#0066cc',
                textColor: '#ffffff',
                borderRadius: '4'
              }
            },
            settings: {
              renderFrequency: testSuite.usecases.uc7.renderFrequency,
              offer: testSuite.usecases.uc7.offer
            }
          }]
        }],
        experienceSettings: {
          allocation: "0"
        },
        scheduleConfig: {
          cooldownPeriod: {
            triggerEvent: 'Offer is issued',
            value: '2',
            unit: 'Hours'
          },
          startDate: futureDate
        },
        verifyPublished: true
      });

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for runtime verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify banner before and after scheduling start date/time - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Desktop', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc7.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewCartClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
    });

    await test.step('Verify banner is not rendered before scheduling start date/time', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered after scheduling start date/time', async () => {
      await actionRenderPage.scheduleExperience();
      await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });

  test('Verify banner before and after scheduling start date/time - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info and select referrer as Desktop', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc7.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.addToCartClick();
      await websiteNavigationAndClicksPage.viewCartClick();
    });

    await test.step('Verify banner is not rendered before scheduling start date/time', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    });

    await test.step('Verify banner is rendered after scheduling start date/time', async () => {
      await actionRenderPage.scheduleExperience();
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });
  });
});

test.describe.serial(testSuite.usecases.uc8.description, () => {

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc8.experienceName);
    } catch (error) {
      logger.info(`Experience ${experienceName} not found during cleanup or already deleted: ${error}`);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create and verify banner execution', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC8 execution');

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
            },
            buttonConfig: {
              text: 'Get Offer',
              backgroundColor: '#0066cc',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc8.renderFrequency,
            offer: testSuite.usecases.uc8.offer
          }
        },
      {
        deviceType: "Mobile",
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
            },
            buttonConfig: {
              text: 'Get Offer',
              backgroundColor: '#0066cc',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc8.renderFrequency,
            offer: testSuite.usecases.uc8.offer
          }
        }]
      };

      // Create experience configuration
      const experienceConfig: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc8.experienceName,
          trigger: {
            name: testSuite.usecases.uc8.triggerName,
            createNew: false
          }
        },
        variations: [variation],
        experienceSettings: {
          allocation: "50" // Set 50-50 split for test/control group
        },
        verifyPublished: true
      };

      const result = await createBannerExperience(authenticatedPage, experienceConfig);
      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for test/control group verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Load the website and verify Test/Control Group - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Add APIkey and NS info', async () => {

      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc8.referrer);
      await actionRenderPage.testItButtonClick();
    })


    await test.step('Verify user in Test Group', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await page.waitForLoadState('networkidle');
      const group = await verifyTestOrControlGroup(page);
      expect(group).toBe("test");
    });

    await test.step('Verify pill box banner renders', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify on click of pill box banner, popup banner is rendered', async () => {
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(true);
    });

    await test.step('Navigate to landing page to verify control group', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc7.referrer);
      await actionRenderPage.testItButtonClick();
    });

    await test.step('Verify user in Control Group', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      await page.waitForLoadState('domcontentloaded');
      const group = await verifyTestOrControlGroup(page);
      expect(group).toBe("control");
    });
  });

  test('Load the website and verify Test/Control Group - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Add APIkey and NS info', async () => {

      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc8.referrer);
      await actionRenderPage.testItButtonClick();
    })


    await test.step('Verify user in Test Group', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
      await page.waitForLoadState('networkidle');
      const group = await verifyTestOrControlGroup(page);
      expect(group).toBe("test");
    });

    await test.step('Verify pill box banner renders', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
    });

    await test.step('Verify on click of pill box banner, popup banner is rendered', async () => {
      const popupBanner = await verifyPopupBannerOnClickOfPillBox(page);
      expect(popupBanner).toBe(true);
      await actionRenderPage.closeClickOnPopupBanner();
    });

    await test.step('Navigate to landing page to verify control group', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc7.referrer);
      await actionRenderPage.testItButtonClick();
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('Verify user in Control Group', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await page.waitForLoadState('domcontentloaded');
      const group = await verifyTestOrControlGroup(page);
      expect(group).toBe("control");
    });
  });
});

test.describe.serial(testSuite.usecases.uc9.description, () => {
  let offerTitle: string;

  let experienceName1: string;
  let experienceName2: string;

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc9.experienceName[0]);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc9.experienceName[1]);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc9.triggerName[0]);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc9.triggerName[1]);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc9.triggerName[0]);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc9.triggerName[1]);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish First Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC9 - First Experience');

      // Create first experience with high render frequency but low close threshold
      const variation1: ActionVariationConfig = {
        name: "Banner Variation 1",
        actionType: "Banner",
        deviceConfigs: [{
          deviceType: "Desktop",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#f5f5f5',
              borderColor: '#0066cc',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Offer 1',
              textColor: '#333333',
              fontSize: '24',
              offerText: '10% OFF',  // State 1 offer text
              offerTextColor: '#0066cc',  // Different color for offer text
              offerFontSize: '28'  // Larger font for offer text
            },
            buttonConfig: {
              text: 'Get Offer',
              backgroundColor: '#0066cc',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc9.renderFrequency,  // High render frequency
            position: 'Top',
            offer: testSuite.usecases.uc9.offer[0]
          }
        },
      {
        deviceType: "Mobile",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#f5f5f5',
              borderColor: '#0066cc',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Offer 1',
              textColor: '#333333',
              fontSize: '24',
              offerText: '10% OFF',  // State 1 offer text
              offerTextColor: '#0066cc',  // Different color for offer text
              offerFontSize: '28'  // Larger font for offer text
            },
            buttonConfig: {
              text: 'Get Offer',
              backgroundColor: '#0066cc',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc9.renderFrequency,  // High render frequency
            position: 'Top',
            offer: testSuite.usecases.uc9.offer[0]
          }
        }]
      };

      const experienceConfig1: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc9.experienceName[0],
          audience: {
            name: testSuite.usecases.uc9.audienceName[0],
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc9.triggerName[0],
            createNew: true,
            types: ['page', 'userActivity'],
            typeConfigs: {
              pageType: {
                includePages: testSuite.usecases.uc9.includedPages
              },
              userActivity: {
                matchType: 'all',
                conditions: [
                  {
                    field: 'viewed product details',
                    operator: 'At least',
                    value: 1
                  }
                ]
              }
            }
          }
        },
        variations: [variation1],
        experienceSettings: {
          allocation: "0"
        },
        scheduleConfig: {
          cooldownPeriod: {
            triggerEvent: 'Offer is issued',
            value: '2',
            unit: 'Days'
          }
        },
        verifyPublished: true
      };

      const result1 = await createBannerExperience(authenticatedPage, experienceConfig1);
      experienceName1 = result1.experienceName;
      logger.info(`First experience "${experienceName1}" created for banner suppression test`);
    } catch (error) {
      logger.error('Failed to create first experience:', error);
      throw error;
    }
  });

  test('Create & Publish Second Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC9 - Second Experience');

      // Create second experience with low render frequency but high close threshold
      const variation2: ActionVariationConfig = {
        name: "Banner Variation 2",
        actionType: "Banner",
        deviceConfigs: [{
          deviceType: "Desktop",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#fff4e8',
              borderColor: '#ff6600',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Offer 2',
              textColor: '#ff6600',
              fontSize: '24',
              offerText: '20% OFF',  // State 1 offer text
              offerTextColor: '#cc0000',  // Different color for offer text
              offerFontSize: '28'  // Larger font for offer text
            },
            buttonConfig: {
              text: 'Claim Now',
              backgroundColor: '#ff6600',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc9.renderFrequency,   // Low render frequency
            closeThreshold: testSuite.usecases.uc9.closeThreshold,    // High close threshold
            position: 'Bottom',
            offer: testSuite.usecases.uc9.offer[1]
          }
        },
      {
        deviceType: "Mobile",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#fff4e8',
              borderColor: '#ff6600',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Offer 2',
              textColor: '#ff6600',
              fontSize: '24',
              offerText: '20% OFF',  // State 1 offer text
              offerTextColor: '#cc0000',  // Different color for offer text
              offerFontSize: '28'  // Larger font for offer text
            },
            buttonConfig: {
              text: 'Claim Now',
              backgroundColor: '#ff6600',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc9.renderFrequency,   // Low render frequency
            closeThreshold: testSuite.usecases.uc9.closeThreshold,    // High close threshold
            position: 'Bottom',
            offer: testSuite.usecases.uc9.offer[1]
          }
        }]
      };

      const experienceConfig2: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc9.experienceName[1],
          audience: {
            name: testSuite.usecases.uc9.audienceName[1],
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc9.triggerName[1],
            createNew: true,
            types: ['page', 'userActivity'],
            typeConfigs: {
              pageType: {
                includePages: testSuite.usecases.uc9.includedPages
              },
              userActivity: {
                matchType: 'all',
                conditions: [
                  {
                    field: 'viewed Home',
                    operator: 'At least',
                    value: 1
                  }
                ]
              }
            }
          }
        },
        variations: [variation2],
        experienceSettings: {
          allocation: "0"
        },
        scheduleConfig: {
          cooldownPeriod: {
            triggerEvent: 'Offer is issued',
            value: '2',
            unit: 'Days'
          }
        },
        verifyPublished: true
      };

      const result2 = await createBannerExperience(authenticatedPage, experienceConfig2);
      experienceName2 = result2.experienceName;
      logger.info(`Second experience "${experienceName2}" created for banner suppression test`);
    } catch (error) {
      logger.error('Failed to create second experience:', error);
      throw error;
    }
  });

  test('Verify offer  to be locked for remainder of session without setting the experience priority - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc9.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });
  });

  test('Verify offer  to be locked for remainder of session without setting the experience priority - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc9.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });
  });

  test('Prioritize Second Experience', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting Experience Prioritization');

      await prioritizeExperience(authenticatedPage, {
        experienceName: experienceName2,
        verifyAfterSave: true
      });

      logger.info(`Successfully prioritized "${experienceName2}"`);
    } catch (error) {
      logger.error(`Failed to prioritize "${experienceName2}" :`, error);
      throw error;
    }
  });

  test('Verify offer  to be locked for remainder of session after setting the experience priority - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);
    offerTitle = "20% OFF";

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc9.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();

    });

    await test.step('Verify pill box banner renders', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      expect(await actionRenderPage.fetchPillBoxOfferText()).toBe(offerTitle)
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      expect(await actionRenderPage.fetchPillBoxOfferText()).toBe(offerTitle);
    });
  });

  test('Verify offer  to be locked for remainder of session after setting the experience priority - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);
    offerTitle = "20% OFF";

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc9.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();

    });

    await test.step('Verify pill box banner renders', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      expect(await actionRenderPage.fetchPillBoxOfferText()).toBe(offerTitle)
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      expect(await actionRenderPage.fetchPillBoxOfferText()).toBe(offerTitle);
    });
  });
});

test.describe.serial(testSuite.usecases.uc10.description, () => {
  let offerTitle: string;

  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc10.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc10.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc10.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience with Multiple Actions', async ({ authenticatedPage }) => {
    test.setTimeout(150000); // 2.5 minutes instead of default 90 seconds
    try {
      logger.info('Starting UC10 execution');

      // Create first variation config
      const variation1: ActionVariationConfig = {
        name: "Banner Variation 1",
        actionType: "Banner",
        deviceConfigs: [{
          deviceType: "Desktop",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#f5f5f5',
              borderColor: '#0066cc',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Multi-Action Offer1',
              textColor: '#333333',
              fontSize: '24',
              offerText: '10% OFF',
              offerTextColor: '#0066cc',  // Different color for offer text
              offerFontSize: '28'         // Larger font for offer text
            },
            buttonConfig: {
              text: 'Get Offer',
              backgroundColor: '#0066cc',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc10.renderFrequency,
            closeThreshold: testSuite.usecases.uc10.closeThreshold,
            position: 'Top',
            offer: testSuite.usecases.uc10.offer[0]
          }
        },
        {
        deviceType: "Mobile",
        bannerConfig: {
          containerConfig: {
            backgroundColor: '#f5f5f5',
            borderColor: '#0066cc',
            borderWidth: '2',
            borderRadius: '8'
          },
          textConfig: {
            text: 'Special Multi-Action Offer1',
            textColor: '#333333',
            fontSize: '24',
            offerText: '10% OFF',
            offerTextColor: '#0066cc',  // Different color for offer text
            offerFontSize: '28'         // Larger font for offer text
          },
          buttonConfig: {
            text: 'Get Offer',
            backgroundColor: '#0066cc',
            textColor: '#ffffff',
            borderRadius: '4'
          }
        },
        settings: {
          renderFrequency: testSuite.usecases.uc10.renderFrequency,
          closeThreshold: testSuite.usecases.uc10.closeThreshold,
          position: 'Top',
          offer: testSuite.usecases.uc10.offer[0]
        }
      }]
      };

      // Create second variation config
      const variation2: ActionVariationConfig = {
        name: "Banner Variation 2",
        actionType: "Banner",
        deviceConfigs: [{
          deviceType: "Desktop",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#fff4e8',
              borderColor: '#ff6600',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Multi-Action Offer2',
              textColor: '#ff6600',
              fontSize: '24',
              offerText: '20% OFF',
              offerTextColor: '#cc0000',  // Different color for offer text
              offerFontSize: '28'         // Larger font for offer text
            },
            buttonConfig: {
              text: 'Claim Now',
              backgroundColor: '#ff6600',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc10.renderFrequency,
            closeThreshold: testSuite.usecases.uc10.closeThreshold,
            position: 'Center',
            offer: testSuite.usecases.uc10.offer[1]
          }
        },
      {
        deviceType: "Mobile",
          bannerConfig: {
            containerConfig: {
              backgroundColor: '#fff4e8',
              borderColor: '#ff6600',
              borderWidth: '2',
              borderRadius: '8'
            },
            textConfig: {
              text: 'Special Multi-Action Offer2',
              textColor: '#ff6600',
              fontSize: '24',
              offerText: '20% OFF',
              offerTextColor: '#cc0000',  // Different color for offer text
              offerFontSize: '28'         // Larger font for offer text
            },
            buttonConfig: {
              text: 'Claim Now',
              backgroundColor: '#ff6600',
              textColor: '#ffffff',
              borderRadius: '4'
            }
          },
          settings: {
            renderFrequency: testSuite.usecases.uc10.renderFrequency,
            closeThreshold: testSuite.usecases.uc10.closeThreshold,
            position: 'Center',
            offer: testSuite.usecases.uc10.offer[1]
          }
        }]
      };

      // Create experience configuration
      const experienceConfig: BannerExperienceConfig = {
        baseConfig: {
          name: testSuite.usecases.uc10.experienceName,
          audience: {
            name: testSuite.usecases.uc10.audienceName,
            createNew: false
          },
          trigger: {
            name: testSuite.usecases.uc10.triggerName,
            createNew: true,
            types: ['page', 'prediction', 'userActivity'],
            typeConfigs: {
              pageType: {
                includePages: testSuite.usecases.uc10.includedPages
              },
              prediction: {
                labels: ['On the fence', 'Highly likely to buy']
              },
              userActivity: {
                matchType: 'all',
                conditions: [
                  {
                    field: 'viewed product details',
                    operator: 'At least',
                    value: 1
                  }
                ]
              }
            }
          }
        },
        variations: [variation1, variation2],
        experienceSettings: {
          allocation: "0"
        },
        verifyPublished: true
      };

      const result = await createBannerExperience(authenticatedPage, experienceConfig);

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created with multiple banner variations`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify the same variation to be shown to maintain the stickiness - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc10.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });

    await test.step('End the session', async () => {
      await websiteNavigationAndClicksPage.sessionEndCall();
    });

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify same pill box banner renders in next session', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });


  });

  test('Verify the same variation to be shown to maintain the stickiness - MobileWeb', async ({ browser }) => {
    const iPhoneContext = await browserConfig.createDeviceContext(
      browser,
      TargetDeviceType.MOBILE_WEB,
      'iPhone13'
    );
    const page = await iPhoneContext.newPage();
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc10.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify same pill box banner renders on other pages', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });

    await test.step('End the session', async () => {
      await websiteNavigationAndClicksPage.sessionEndCall();
    });

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Men");
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify same pill box banner renders in next session', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);
    });


  });
});

test.describe.serial(testSuite.usecases.uc11.description, () => {
  let offerTitle: string;
  test.afterAll(async () => {
    const browser = await browserConfig.launchForAfterAll();
    const context = await browser.newContext({ storageState: storageStatePath });
    const page = await context.newPage();

    try {
      const tearDown = new TearDownActions(page);
      await tearDown.deleteExperienceByName(testSuite.usecases.uc11.experienceName);
      await tearDown.deleteTriggerByName(testSuite.usecases.uc11.triggerName);
      await tearDown.deleteAudienceByName(testSuite.usecases.uc11.triggerName);
    } catch (error) {
      logger.info('Cleanup failed:', error);
    } finally {
      await context.close();
      await browser.close();
    }
  });

  test('Create & Publish Experience with Multiple Triggers Activity', async ({ authenticatedPage }) => {
    try {
      logger.info('Starting UC11 execution');

      const result = await createBannerExperience(
        authenticatedPage,
        {
          baseConfig: {
            name: testSuite.usecases.uc11.experienceName,
            audience: {
              name: testSuite.usecases.uc11.audienceName,
              createNew: false
            },
            trigger: {
              name: testSuite.usecases.uc11.triggerName,
              createNew: true,
              types: ['page', 'userActivity', 'sessionActivity'],
              typeConfigs: {
                pageType: {
                  includePages: testSuite.usecases.uc11.includedPages
                },
                userActivity: {
                  matchType: 'all',
                  conditions: [
                    {
                      field: 'viewed product details',
                      operator: '1 To',
                      value: 2
                    }
                  ]
                },
                sessionActivity: {
                  matchType: 'all',
                  conditions: [
                    {
                      field: 'Login Status',
                      operator: 'like',
                      value: 'v'
                    }
                  ]
                }
              }
            }
          },
          variations: [{
            name: "action1",
            actionType: "Banner",
            deviceConfigs: [{
              deviceType: "Desktop",
              bannerConfig: {
                textConfig: {
                  text: 'Welcome Back!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Member Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc11.renderFrequency,
                closeThreshold: testSuite.usecases.uc11.closeThreshold,
                offer: testSuite.usecases.uc11.offer
              }
            },
          {
            deviceType: "Mobile",
              bannerConfig: {
                textConfig: {
                  text: 'Welcome Back!',
                  textColor: '#333333',
                  fontSize: '24'
                },
                buttonConfig: {
                  text: 'Get Member Discount',
                  backgroundColor: '#0066cc',
                  textColor: '#ffffff',
                  borderRadius: '4'
                }
              },
              settings: {
                renderFrequency: testSuite.usecases.uc11.renderFrequency,
                closeThreshold: testSuite.usecases.uc11.closeThreshold,
                offer: testSuite.usecases.uc11.offer
              }
            }
          ]
          }],
          experienceSettings: {
            allocation: "0"
          },
          scheduleConfig: {
            cooldownPeriod: {
              triggerEvent: 'Offer is issued',
              value: '1',
              unit: 'Days'
            }
          },
          verifyPublished: true
        }
      );

      experienceName = result.experienceName;
      logger.info(`Test experience "${experienceName}" created for session activity verification`);
      await expect(true).toBeTruthy();
    } catch (error) {
      logger.error('Failed to create experience:', error);
      throw error;
    }
  });

  test('Verify the same variation to be shown to maintain the stickiness - DesktopWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Create new user', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc11.referrer);
      await actionRenderPage.testItButtonClick();
      await actionRenderPage.userLogin();
      // await websiteNavigationAndClicksPage.sessionEndCall();
    });

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc11.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify closing the offer pillbox should not show', async () => {
      await actionRenderPage.closeClickOnPillBox();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    })

    await test.step('Verify Offer After Login with Existing User', async () => {
      await actionRenderPage.userLogin(actionRenderPage.userId);
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewProductClick();
      // await websiteNavigationAndClicksPage.viewHomeClick();
      // await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      // await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);

    });
  });

  test('Verify the same variation to be shown to maintain the stickiness - MobileWeb', async ({ page }) => {
    const actionRenderPage = new ActionRenderPage(page);
    const websiteNavigationAndClicksPage = new WebsiteNavigationAndClicksPage(page);

    await test.step('Create new user', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc11.referrer);
      await actionRenderPage.testItButtonClick();
      await actionRenderPage.userLogin();
      // await websiteNavigationAndClicksPage.sessionEndCall();
    });

    await test.step('Load the site and Add APIkey and NS info', async () => {
      await actionRenderPage.loadWebsite();
      await actionRenderPage.clearLocalStorageAndReload();
      await actionRenderPage.addAPIKeyAndNSInfo();
      await actionRenderPage.selectReferer(testSuite.usecases.uc11.referrer);
      await actionRenderPage.testItButtonClick();
    })

    await test.step('Peform 5 clicks on the website', async () => {
      await websiteNavigationAndClicksPage.viewProductClick();
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      await websiteNavigationAndClicksPage.viewProductClick();
    });

    await test.step('Verify pill box banner renders and store the offer text', async () => {
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      offerTitle = await actionRenderPage.fetchPillBoxOfferText();
    });

    await test.step('Verify closing the offer pillbox should not show', async () => {
      await actionRenderPage.closeClickOnPillBox();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(false);
    })

    await test.step('Verify Offer After Login with Existing User', async () => {
      await actionRenderPage.userLogin(actionRenderPage.userId);
      await websiteNavigationAndClicksPage.viewHomeClick();
      await websiteNavigationAndClicksPage.viewProductClick();
      // await websiteNavigationAndClicksPage.viewHomeClick();
      // await websiteNavigationAndClicksPage.viewCategoryClick("Women");
      // await websiteNavigationAndClicksPage.viewProductClick();
      const banner = await verifyPillBoxBanner(page);
      expect(banner).toBe(true);
      const nextOfferText = await actionRenderPage.fetchPillBoxOfferText();
      expect(nextOfferText).toBe(offerTitle);

    });
  });
});