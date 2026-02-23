/**
 * Tests for the Experience Builder design-time functionality
 * @tag design-time
 */
import { test } from '@e2e/fixtures/testSetup';
import { createBannerExperience } from '@e2e/steps/createBannerExperience';
import logger from '@e2e/utils/logger';

test('Create banner experience with default settings', async ({ page }) => {
  const { experienceName } = await createBannerExperience(page, {
    baseConfig: {
      name: `Default Banner Experience ${Date.now()}`,
      trigger: {
        name: 'Sample Event',
        createNew: false
      }
    },
    experienceSettings: {
      allocation: "0"
    },
    variations: [{
      name: "Control",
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
            text: 'Special Offer!',
            textColor: '#333333',
            fontSize: '24'
          },
          buttonConfig: {
            text: 'Shop Now',
            backgroundColor: '#0066cc',
            textColor: '#ffffff',
            borderRadius: '4'
          }
        },
        settings: {
          renderFrequency: '2',
          closeThreshold: '2',
          position: 'Center',
          offer: '10% off'
        }
      }]
    }],
    verifyPublished: true
  });
  
  logger.info(`Banner experience "${experienceName}" created and verified`);
});

test('Create banner experience with custom settings', async ({ page }) => {
  const { experienceName } = await createBannerExperience(page, {
    baseConfig: {
      name: `Custom Banner Experience ${Date.now()}`,
      trigger: {
        name: 'Sample Event',
        createNew: false
      }
    },
    experienceSettings: {
      allocation: "0"
    },
    variations: [{
      name: "Control",
      actionType: "Banner",
      deviceConfigs: [{
        deviceType: "Desktop",
        bannerConfig: {
          containerConfig: {
            backgroundColor: '#e8f4ff',
            borderColor: '#0066cc',
            borderWidth: '3',
            borderRadius: '10'
          },
          textConfig: {
            text: 'Exclusive Deal!',
            textColor: '#0066cc',
            fontSize: '28'
          },
          buttonConfig: {
            text: 'Get Discount',
            backgroundColor: '#ff6600',
            textColor: '#ffffff',
            borderRadius: '6'
          }
        },
        settings: {
          renderFrequency: '3',
          closeThreshold: '2',
          position: 'Top',
          offer: '20% off'
        }
      }]
    },
    {
      name: "Variation 1",
      actionType: "Banner",
      deviceConfigs: [{
        deviceType: "Desktop",
        bannerConfig: {
          containerConfig: {
            backgroundColor: '#fff4e8',
            borderColor: '#ff6600',
            borderWidth: '3',
            borderRadius: '10'
          },
          textConfig: {
            text: 'Limited Time Offer!',
            textColor: '#ff6600',
            fontSize: '28'
          },
          buttonConfig: {
            text: 'Claim Now',
            backgroundColor: '#0066cc',
            textColor: '#ffffff',
            borderRadius: '6'
          }
        },
        settings: {
          renderFrequency: '3',
          closeThreshold: '2',
          position: 'Bottom',
          offer: '25% off'
        }
      }]
    }],
    scheduleConfig: {
      cooldownPeriod: {
        triggerEvent: 'Offer is issued',
        value: '5',
        unit: 'Days'
      }
    },
    verifyPublished: true
  });
  
  logger.info(`Custom banner experience "${experienceName}" created and verified`);
});

test('Create a banner experience with custom schedule dates', async ({ authenticatedPage }) => {
  // Get current date for reference
  const now = new Date();
  
  // Set end date to 30 days from now
  const endDate = new Date(now);
  endDate.setDate(now.getDate() + 30);
  
  const { experienceName } = await createBannerExperience(
    authenticatedPage,
    {
      baseConfig: {
        name: `Scheduled Banner Experience ${Date.now()}`,
        trigger: {
          name: 'Sample Event',
          createNew: false
        }
      },
      experienceSettings: {
        allocation: "0"
      },
      variations: [{
        name: "Control",
        actionType: "Banner",
        deviceConfigs: [{
          deviceType: "Desktop",
          bannerConfig: {
            textConfig: {
              text: 'Limited Time Offer!',
              textColor: '#ff3300',
              fontSize: '24'
            }
          },
          settings: {
            renderFrequency: '2',
            offer: '15% off'
          }
        }]
      }],
      scheduleConfig: {
        startDate: now,
        cooldownPeriod: {
          triggerEvent: 'Offer is issued',
          value: '3',
          unit: 'Days'
        }
      },
      verifyPublished: true
    }
  );
  
  logger.info(`Scheduled banner experience "${experienceName}" created with custom dates and verified`);
});