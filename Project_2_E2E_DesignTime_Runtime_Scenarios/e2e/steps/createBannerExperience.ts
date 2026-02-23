/**
 * High-level steps for creating a banner experience
 */
import { Page } from '@playwright/test';
import logger from '@e2e/utils/logger';

import { 
  navigateToCreateExperience, 
  configureExperienceTargetTab, 
  publishExperience, 
  ExperienceConfig 
} from '@e2e/actions/design-time/createExperience';

import { 
  navigateToActionTab,
  configureActionVariation,
  ActionVariationConfig,
  DeviceConfig,
  BannerConfig,
  ExperienceSettings,
  BannerElementConfig,
  configureBannerState,
  addContainerElement
} from '@e2e/actions/design-time/configureBanner';

import { 
  navigateToScheduleTab, 
  configureSchedule, 
  ScheduleConfig 
} from '@e2e/actions/design-time/configureSchedule';

import { 
  verifyExperiencePublished 
} from '@e2e/verifications/experienceVerification';

import { ScheduleTabPage } from '@e2e/pages/ScheduleTabPage';

export interface BannerExperienceConfig {
  baseConfig: ExperienceConfig;
  variations: ActionVariationConfig[];
  experienceSettings: ExperienceSettings;
  bannerConfig?: {
    state1OfferText?: string;
    containerConfig?: BannerElementConfig;
    textConfig?: BannerElementConfig;
    buttonConfig?: BannerElementConfig;
  };
  scheduleConfig?: {
    startDate?: Date;
    cooldownPeriod?: {
      triggerEvent: string;
      value: string;
      unit: string;
    };
  };
  verifyPublished?: boolean;
}

/**
 * Create a complete banner experience with all necessary configurations
 */
export async function createBannerExperience(
  page: Page,
  config: BannerExperienceConfig
): Promise<{ experienceName: string }> {
  logger.info('Starting banner experience creation workflow');
  
  // Step 1: Navigate to create experience
  const { experienceBuilder } = await navigateToCreateExperience(page);
  
  // Step 2: Configure target tab
  const { experienceName } = await configureExperienceTargetTab(page, config.baseConfig);
  
  // Step 3: Navigate to and configure action tab
  const actionTab = await navigateToActionTab(page, experienceBuilder);

  // Configure state and offer text if provided
  if (config.bannerConfig?.state1OfferText) {
    await configureBannerState(actionTab, {
      offerText: config.bannerConfig.state1OfferText
    });
  }

  // Note: Container element will be added during configureActionVariation()
  // No need to add it separately here to avoid duplicate calls

  // Configure each variation
  for (let i = 0; i < config.variations.length; i++) {
    await configureActionVariation(actionTab, config.variations[i], config.experienceSettings, i);
  }
  
  // Step 4: Navigate to and configure schedule tab
  if (config.scheduleConfig) {
    const scheduleTab = await navigateToScheduleTab(page, experienceBuilder);
    
    // Transform Date into required format
    const scheduleConfig = {
      ...config.scheduleConfig,
      startDate: config.scheduleConfig.startDate ? {
        day: config.scheduleConfig.startDate.getDate(),
        month: config.scheduleConfig.startDate.getMonth() + 1,
        year: config.scheduleConfig.startDate.getFullYear(),
        hours: config.scheduleConfig.startDate.getHours(),
        minutes: config.scheduleConfig.startDate.getMinutes()
      } : undefined
    };
    
    await configureSchedule(scheduleTab, scheduleConfig);
  } else {
    // Navigate to schedule tab without setting any defaults
    await navigateToScheduleTab(page, experienceBuilder);
  }
  
  // Step 5: Publish the experience
  await publishExperience(page, experienceBuilder);
  
  // Step 6: Verify the experience was published if requested
  if (config.verifyPublished !== false) {
    await verifyExperiencePublished(page, experienceName);
  }
  
  logger.info(`Banner experience "${experienceName}" created successfully`);
  
  return { experienceName };
} 