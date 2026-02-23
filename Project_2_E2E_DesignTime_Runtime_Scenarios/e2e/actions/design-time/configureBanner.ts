/**
 * Actions for configuring banners in the Action tab
 */
import { Page } from '@playwright/test';
import { ActionTabPage } from '@e2e/pages/ActionTabPage';
import { ExperienceBuilderPage } from '@e2e/pages/ExperienceBuilderPage';
import logger from '@e2e/utils/logger';

export interface BannerElementConfig {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: string;
  borderRadius?: string;
  fontSize?: string;
  textColor?: string;
  text?: string;
  state1OfferText?: string;  // New field for state 1 offer text
}

export interface BannerConfig {
  containerConfig?: {
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: string;
    borderRadius?: string;
  };
  textConfig: {
    text: string;
    textColor?: string;
    fontSize?: string;
    offerText?: string;
    offerTextColor?: string;  // Separate color for offer text
    offerFontSize?: string;   // Separate font size for offer text
  };
  buttonConfig?: {
    text?: string;
    backgroundColor?: string;
    textColor?: string;
    borderRadius?: string;
  };
  state1OfferText?: string;  // Add state1OfferText to BannerConfig
}

export interface ActionSettings {
  renderFrequency?: string;
  closeThreshold?: string;
  offer?: string;
  position?: string;
}

export interface DeviceConfig {
  deviceType: 'Desktop' | 'Mobile';
  bannerConfig?: BannerConfig;
  settings?: ActionSettings;
}

export interface ActionVariationConfig {
  name?: string;
  actionType: 'Banner' | 'Offer';
  deviceConfigs: DeviceConfig[];
}

export interface ExperienceSettings {
  allocation: string;
}

/**
 * Navigate to the Action tab in the Experience Builder
 */
export async function navigateToActionTab(
  page: Page,
  experienceBuilder: ExperienceBuilderPage
): Promise<ActionTabPage> {
  logger.info('Initializing Action tab navigation');
  
  // Initialize action tab
  const actionTab = new ActionTabPage(page);
  
  // Navigate to Action tab
  await experienceBuilder.navigateToActionTab();
  
  logger.info('Action tab navigation complete');
  return actionTab;
}

/**
 * Add and configure a container element
 */
export async function addContainerElement(
  actionTab: ActionTabPage,
  config?: BannerElementConfig
): Promise<void> {
  logger.info('Adding and configuring container element');
  
  // Add container element
  await actionTab.addContainerElement();
  
  // Configure container if config is provided
  if (config) {
    if (config.backgroundColor) {
      await actionTab.setBackgroundColor(config.backgroundColor);
    }
    
    if (config.borderColor) {
      await actionTab.setBorderColor(config.borderColor);
    }
    
    if (config.borderWidth) {
      await actionTab.setBorderWidth(config.borderWidth);
    }
    
    if (config.borderRadius) {
      await actionTab.setBorderRadius(config.borderRadius);
    }
    
    if (config.fontSize) {
      await actionTab.setFontSize(config.fontSize);
    }
    
    if (config.textColor) {
      await actionTab.setTextColor(config.textColor);
    }
  }
  
  // Apply changes
  await actionTab.clickApplyButton();
  
  logger.info('Container element added and configured');
}

/**
 * Add and configure a text element
 */
export async function addTextElement(
  actionTab: ActionTabPage,
  config?: BannerElementConfig & { 
    text?: string; 
    offerText?: string;
    offerTextColor?: string;
    offerFontSize?: string;
  }
): Promise<void> {
  logger.info('Adding and configuring text element');
  
  // Add and configure main text element
  await actionTab.addTextElement();
  
  // Configure main text if config is provided
  if (config) {
    if (config.text) {
      await actionTab.setElementText(config.text);
    }
    
    if (config.textColor) {
      await actionTab.setTextColor(config.textColor);
    }
    
    if (config.fontSize) {
      await actionTab.setFontSize(config.fontSize);
    }

    // Apply main text changes
    await actionTab.clickApplyButton();
    logger.info('Main text element configured');

    // Add and configure offer text if provided
    if (config.offerText) {
      await actionTab.addOfferTextElement();
      await actionTab.setElementText(config.offerText);
      
      // Use offer-specific styling if provided, otherwise fallback to main text styling
      if (config.offerTextColor) {
        await actionTab.setTextColor(config.offerTextColor);
      }
      
      if (config.offerFontSize) {
        await actionTab.setFontSize(config.offerFontSize);
      }

      // Apply offer text changes
      await actionTab.clickApplyButton();
      logger.info('Offer text element configured');
    }
  }
  
  logger.info('Text element(s) configuration completed');
}

/**
 * Add and configure a button element
 */
export async function addButtonElement(
  actionTab: ActionTabPage,
  config?: BannerElementConfig & { text?: string }
): Promise<void> {
  logger.info('Adding and configuring button element');
  
  // Add button element
  await actionTab.addButtonElement();
  
  // Configure button if config is provided
  if (config) {
    if (config.text) {
      await actionTab.setButtonText(config.text);
    }
    
    if (config.backgroundColor) {
      await actionTab.setBackgroundColor(config.backgroundColor);
    }
    
    if (config.textColor) {
      await actionTab.setTextColor(config.textColor);
    }
    
    if (config.borderRadius) {
      await actionTab.setBorderRadius(config.borderRadius);
    }
  }
  
  // Apply changes
  await actionTab.clickApplyButton();
  
  logger.info('Button element added and configured');
}

/**
 * Configure banner settings (frequency, threshold, offer, etc.)
 */
export async function configureBannerSettings(
  actionTab: ActionTabPage,
  config: {
    renderFrequency?: string;
    closeThreshold?: string;
    offer?: string;
    position?: string;
  }
): Promise<void> {
  logger.info('Configuring banner settings');
  
  if (config.renderFrequency) {
    await actionTab.setRenderFrequency(config.renderFrequency);
  }
  
  if (config.closeThreshold) {
    await actionTab.setCloseThreshold(config.closeThreshold);
  }
  
  if (config.offer) {
    await actionTab.selectOffer(config.offer);
  }
  
  if (config.position) {
    await actionTab.selectPosition(config.position);
  }
  
  logger.info('Banner settings configured');
}

/**
 * Configure banner state and its offer text if provided
 */
export async function configureBannerState(
  actionTab: ActionTabPage,
  config: {
    offerText?: string;
  }
): Promise<void> {
  logger.info('Configuring banner state');
  
  if (config.offerText) {
    await actionTab.modifyState1OfferText(config.offerText);
  }
  
  logger.info('Banner state configured');
}

/**
 * Configure banner elements for a specific device type
 */
async function configureBannerForDevice(
  actionTab: ActionTabPage,
  deviceConfig: DeviceConfig
): Promise<void> {
  // Select device type
  await actionTab.selectDeviceType(deviceConfig.deviceType);
  logger.info(`Configuring banner for ${deviceConfig.deviceType}`);

  if (deviceConfig.bannerConfig) {
    // Configure container if provided
    if (deviceConfig.bannerConfig.containerConfig) {
      await addContainerElement(actionTab, deviceConfig.bannerConfig.containerConfig);
    }

    // Configure text if provided
    if (deviceConfig.bannerConfig.textConfig) {
      await addTextElement(actionTab, deviceConfig.bannerConfig.textConfig);
    }

    // Configure button if provided
    if (deviceConfig.bannerConfig.buttonConfig) {
      await addButtonElement(actionTab, deviceConfig.bannerConfig.buttonConfig);
    }

    // Configure state and offer text if provided
    if (deviceConfig.bannerConfig.textConfig?.offerText) {
      await configureBannerState(actionTab, { 
        offerText: deviceConfig.bannerConfig.textConfig.offerText 
      });
    }
    // Note: selectState2() is already called by addContainerElement() and modifyState1OfferText()
    // No need to call it again here to avoid multiple rapid clicks
  }

  // Configure settings if provided
  if (deviceConfig.settings) {
    // Apply render frequency
    if (deviceConfig.settings.renderFrequency) {
      await actionTab.setRenderFrequency(deviceConfig.settings.renderFrequency);
    }

    // Apply close threshold
    if (deviceConfig.settings.closeThreshold) {
      await actionTab.setCloseThreshold(deviceConfig.settings.closeThreshold);
    }

    // Apply offer
    if (deviceConfig.settings.offer) {
      await actionTab.selectOffer(deviceConfig.settings.offer);
    }

    // Apply position
    if (deviceConfig.settings.position) {
      await actionTab.selectPosition(deviceConfig.settings.position);
    }
  }

  logger.info(`Completed configuring banner for ${deviceConfig.deviceType}`);
}

/**
 * Configure a single action variation
 */
export async function configureActionVariation(
  actionTab: ActionTabPage,
  config: ActionVariationConfig,
  experienceSettings: ExperienceSettings,
  variationIndex: number = 0
): Promise<void> {
  logger.info(`Configuring action variation ${variationIndex}`);

  // If not the first variation, add a new variation
  // The new variation will be automatically selected
  if (variationIndex > 0) {
    await actionTab.addVariation();
  }

  // Set experience allocation (only for the first variation)
  if (variationIndex === 0 && experienceSettings.allocation) {
    await actionTab.selectAllocation(experienceSettings.allocation);
  }

  // Only select action type if it's not Banner (since Banner is default)
  if (config.actionType !== 'Banner') {
    await actionTab.selectOfferAction();
  }

  // Configure each device type
  for (const deviceConfig of config.deviceConfigs) {
    await configureBannerForDevice(actionTab, deviceConfig);
  }

  logger.info(`Completed configuring variation ${variationIndex}`);
}

/**
 * Configure multiple action variations
 */
export async function configureMultipleActionVariations(
  actionTab: ActionTabPage,
  variations: ActionVariationConfig[],
  experienceSettings: ExperienceSettings
): Promise<void> {
  logger.info(`Configuring ${variations.length} action variations`);
  
  for (let i = 0; i < variations.length; i++) {
    await configureActionVariation(actionTab, variations[i], experienceSettings, i);
  }
  
  logger.info('Completed configuring all variations');
} 