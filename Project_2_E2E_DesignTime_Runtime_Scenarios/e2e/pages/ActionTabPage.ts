import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class ActionTabPage {
  readonly page: Page;
  
  // Action type selection
  readonly bannerActionButton: Locator;
  readonly offerActionButton: Locator;
  
  // State selection
  readonly state1Button: Locator;
  readonly state2Button: Locator;
  readonly state1OfferText: Locator;
  
  // Device type selection
  readonly desktopDeviceTab: Locator;
  readonly mobileDeviceTab: Locator;
  
  // Banner editor components
  readonly bannerEditor: Locator;
  readonly bannerPreview: Locator;
  readonly bannerTextButton: Locator;
  readonly bannerOfferTextButton: Locator;
  readonly bannerButtonElement: Locator;
  readonly bannerLinkElement: Locator;
  readonly bannerContainerElement: Locator;
  
  // Banner style components
  readonly textColorPicker: Locator;
  readonly backgroundColorPicker: Locator;
  readonly fontSizeSelector: Locator;
  readonly fontFamilySelector: Locator;
  readonly titleTextInput: Locator;
  readonly buttonTextInput: Locator;
  readonly borderRadiusInput: Locator;
  readonly borderWidthInput: Locator;
  readonly borderColorPicker: Locator;
  readonly applyButton: Locator;
  
  // Settings panel
  readonly renderFrequencyInput: Locator;
  readonly closeThresholdInput: Locator;
  
  // Offer panel
  readonly selectOfferLink: Locator;
  readonly addOfferButton: Locator;

  // Position panel
  readonly positionOption: Locator;

  // Allocation panel
  readonly allocationInput: Locator;

  // Variations
  readonly addVariationButton: Locator;
  readonly deleteVariationButton: Locator;
  readonly variationsList: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // State selection
    this.state1Button = page.getByRole('button', { name: 'State 1' });
    this.state2Button = page.getByRole('button', { name: 'State 2' });
    this.state1OfferText = page.getByTestId('banner-editor-container-1').getByText('20% Off', { exact: true });
    
    // Action type selection
    this.bannerActionButton = page.getByRole('button', { name: 'Banner' });
    this.offerActionButton = page.getByRole('button', { name: 'Offer' });

    // Device type selection
    this.desktopDeviceTab = page.getByRole('tab', { name: 'Desktop' });
    this.mobileDeviceTab = page.getByRole('tab', { name: 'Mobile' });
    
    // Banner editor components
    this.bannerEditor = page.getByTestId('banner-editor');
    this.bannerPreview = page.getByTestId('preview-button');
    this.bannerTextButton = page.getByTestId('banner-editor-container-2').getByText('Special Offer');
    this.bannerOfferTextButton = page.getByTestId('banner-editor-container-2').getByText('20% OFF', { exact: true });
    this.bannerButtonElement = page.getByTestId('banner-editor-container-2').getByText('Apply Offer');
    this.bannerLinkElement = page.getByRole('button', { name: 'Link' });
    this.bannerContainerElement = page.getByTestId('banner-editor-container-2').getByText('+ Special Offer 20% OFF All');
    
    // Banner style components
    this.textColorPicker = page.getByTestId('color-picker-Color');
    this.backgroundColorPicker = page.getByTestId('color-picker-Background').getByRole('textbox');
    this.fontSizeSelector = page.getByTestId('unit-input-Font Size');
    this.fontFamilySelector = page.getByTestId('font-picker-Font');
    this.titleTextInput = page.getByRole('textbox', { name: 'Title Text' });
    this.buttonTextInput = page.getByRole('textbox', { name: 'Button Text' });
    this.borderRadiusInput = page.getByTestId('unit-input-Radius');
    this.borderWidthInput = page.getByTestId('unit-input-Width');
    this.borderColorPicker = page.getByTestId('color-picker-Border').getByRole('textbox');
    this.applyButton = page.getByTestId('apply-button');
    
    // Settings panel
    this.renderFrequencyInput = page.getByTestId('number-input-field').first();
    this.closeThresholdInput = page.getByTestId('number-input-field').nth(1);

    // Offer panel
    this.selectOfferLink = page.getByTestId('offer-panel-select-button');
    this.addOfferButton = page.getByTestId('add-offer-button');

    // Position panel
    this.positionOption = page.getByTestId('radio-option-center'); 

    // Allocation panel
    this.allocationInput = page.getByTestId('number-input-field').nth(2);

    // Variations
    this.addVariationButton = page.getByRole('tab', { name: 'add tab' });
    this.deleteVariationButton = page.getByTestId('delete-variation-button');
    this.variationsList = page.getByTestId('variations-list');
  }

  // Basic action methods
  async selectBannerAction() {
    await this.bannerActionButton.click();
    logger.info('Selected Banner action type');
  }

  async selectOfferAction() {
    await this.offerActionButton.click();
    logger.info('Selected Offer action type');
  }

  async selectAllocation(value: string) {
    await this.allocationInput.click();
    await this.allocationInput.fill(value);
    logger.info(`Set allocation to: ${value}`);
  }

  async addVariation() {
    await this.addVariationButton.click();
    logger.info('Added new variation');
  }

  async selectVariation(index: number) {
    const variation = this.variationsList.locator(`li`).nth(index);
    await variation.click();
    logger.info(`Selected variation at index ${index}`);
  }

  async deleteVariation(index: number) {
    await this.selectVariation(index);
    await this.deleteVariationButton.click();
    logger.info(`Deleted variation at index ${index}`);
  }

  // Device selection
  async selectDeviceType(deviceType: 'Desktop' | 'Mobile') {
    try {
      logger.info(`Starting device selection for: ${deviceType}`);
      
      // Check if page is still valid
      if (this.page.isClosed()) {
        throw new Error('Page has been closed');
      }
      
      const deviceTab = deviceType === 'Desktop' ? this.desktopDeviceTab : this.mobileDeviceTab;
      await deviceTab.waitFor({ state: 'visible', timeout: 5000 });
      await deviceTab.click();
      logger.info(`Selected ${deviceType} device type`);
      await this.page.waitForLoadState('networkidle');
      
      logger.info(`✅ Successfully selected ${deviceType} device`);
    } catch (error) {
      logger.error(`❌ Failed to select ${deviceType} device:`, error);
      throw error;
    }
  }

  // Banner element methods
  async addTextElement() {
    try {
      logger.info('Starting to add text element...');
      
      // First ensure State 2 is selected
      logger.info('Ensuring State 2 is selected before adding text...');
      await this.selectState2();
      
      // Wait for network and animations
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000);
      
      // Verify State 2 is actually selected
      const isState2Selected = await this.state2Button.getAttribute('aria-selected');
      logger.info(`State 2 selected state: ${isState2Selected}`);
      
      if (isState2Selected !== 'true') {
        logger.info('State 2 not selected, trying again...');
        await this.selectState2();
        await this.page.waitForTimeout(1000);
      }
      
      // Now try to click the text element
      logger.info('Attempting to click text element...');
      await this.bannerTextButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.bannerTextButton.click();
      logger.info('Successfully clicked text element');
      
    } catch (error) {
      logger.error('Failed to add text element:', error);
      throw error;
    }
  }

  async addOfferTextElement() {
    await this.bannerOfferTextButton.click();
    await this.titleTextInput.click();
    logger.info('Added offer text element');
  }

  async addButtonElement() {
    await this.bannerButtonElement.click();
    logger.info('Added button element');
  }

  async addContainerElement() {
    try {
      logger.info('Starting container element addition process');
      
      // First select State 2
      logger.info('Attempting to select State 2...');
      await this.selectState2();
      logger.info('State 2 selection completed');
      
      // Wait for container element to be visible and clickable
      logger.info('Waiting for container element to be visible...');
      await this.bannerContainerElement.waitFor({ state: 'visible', timeout: 10000 });
      logger.info('Container element is visible');
      
      logger.info('Waiting for network idle...');
      await this.page.waitForLoadState('networkidle');
      logger.info('Network is idle');
      
      // Wait a bit more to ensure UI is stable
      await this.page.waitForTimeout(500);
      
      // Try clicking with retry logic
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          logger.info(`Attempt ${attempt} to click container element...`);
          
          // Check if container is visible and enabled
          const isVisible = await this.bannerContainerElement.isVisible();
          const isEnabled = await this.bannerContainerElement.isEnabled();
          logger.info(`Container state - Visible: ${isVisible}, Enabled: ${isEnabled}`);
          
          if (!isVisible || !isEnabled) {
            logger.warn('Container element not ready, waiting...');
            await this.page.waitForTimeout(1000);
            continue;
          }
          
          await this.bannerContainerElement.click({ timeout: 5000 });
          logger.info('Successfully clicked container element');
          
          // Wait for any modal or configuration panel to open
          await this.page.waitForTimeout(1000);
          logger.info('Container element clicked successfully');
          return;
        } catch (error) {
          logger.error(`Attempt ${attempt} failed:`, error);
          if (attempt === 3) throw error;
          logger.info('Waiting before retry...');
          await this.page.waitForTimeout(1500);
        }
      }
    } catch (error) {
      logger.error('Failed to add container element:', error);
      throw error;
    }
  }

  // Style methods
  async setElementText(text: string) {
    await this.titleTextInput.click();
    await this.titleTextInput.fill(text);
    logger.info(`Set text to: ${text}`);
  }

  async setOfferText(text: string) {
    await this.addOfferTextElement();
    await this.titleTextInput.fill(text);
    logger.info(`Set offer text to: ${text}`);
  }

  async setButtonText(text: string) {
    await this.buttonTextInput.click();
    await this.buttonTextInput.fill(text);
    logger.info(`Set button text to: ${text}`);
  }

  async setTextColor(color: string) {
    await this.textColorPicker.locator('input').fill(color);
    logger.info(`Set text color to: ${color}`);
  }

  async setBackgroundColor(color: string) {
    await this.backgroundColorPicker.click();
    await this.backgroundColorPicker.fill(color);
    logger.info(`Set background color to: ${color}`);
  }

  async setBorderRadius(radius: string) {
    await this.borderRadiusInput.getByRole('spinbutton').fill(radius);
    logger.info(`Set border radius to: ${radius}`);
  }

  async setBorderWidth(width: string) {
    await this.borderWidthInput.getByRole('spinbutton').fill(width);
    logger.info(`Set border width to: ${width}`);
  }

  async setBorderColor(color: string) {
    await this.borderColorPicker.click();
    await this.borderColorPicker.fill(color);
    logger.info(`Set border color to: ${color}`);
  }

  async setFontSize(size: string) {
    await this.fontSizeSelector.getByRole('spinbutton').fill(size);
    logger.info(`Set font size to: ${size}`);
  }

  async clickApplyButton() {
    try {
      logger.info('Starting Apply button click process');
      
      // Wait for apply button to be visible and enabled
      await this.applyButton.waitFor({ state: 'visible', timeout: 5000 });
      const isEnabled = await this.applyButton.isEnabled();
      
      if (!isEnabled) {
        logger.warn('Apply button is not enabled, waiting...');
        await this.page.waitForTimeout(1000);
      }
      
      await this.applyButton.click();
      logger.info('Clicked Apply button');
      
      // Wait for any changes to be applied
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(500);
      
      logger.info('Apply button click completed successfully');
    } catch (error) {
      logger.error('Failed to click Apply button:', error);
      throw error;
    }
  }

  // Settings methods
  async setRenderFrequency(frequency: string) {
    await this.renderFrequencyInput.click();
    await this.renderFrequencyInput.fill(frequency);
    logger.info(`Set render frequency to: ${frequency}`);
  }

  async setCloseThreshold(threshold: string) {
    await this.closeThresholdInput.click();
    await this.closeThresholdInput.fill(threshold);
    logger.info(`Set close threshold to: ${threshold}`);
  }

  async selectOffer(offerName: string) {
    try {
      logger.info(`Starting offer selection for: ${offerName}`);
      
      // Check if page is still valid
      if (this.page.isClosed()) {
        throw new Error('Page has been closed');
      }
      
      // Wait for the select offer button to be ready
      await this.selectOfferLink.waitFor({ state: 'visible', timeout: 10000 });
      logger.info('Select offer link is visible');
      
      // Click the select offer button
      await this.selectOfferLink.click();
      logger.info('Clicked select offer link');
      
      // Wait for offer selection modal/dropdown to appear
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000);
      
      // Find the offer row that contains the offer name and wait for it
      logger.info(`Looking for offer row with text: ${offerName}`);
      const offerRow = this.page.locator('tr', { hasText: offerName }).first();
      await offerRow.waitFor({ state: 'visible', timeout: 10000 });
      logger.info(`Found offer row for: ${offerName}`);
      
      // Click the offer row
      await offerRow.click();
      logger.info(`Clicked offer row for: ${offerName}`);
      
      // Wait for add offer button to be ready and click it
      await this.addOfferButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.addOfferButton.click();
      logger.info(`Clicked add offer button`);
      
      // Wait for any resulting actions to complete
      await this.page.waitForLoadState('networkidle');
      
      logger.info(`✅ Successfully selected offer: ${offerName}`);
    } catch (error) {
      logger.error(`❌ Failed to select offer "${offerName}":`, error);
      throw error;
    }
  }

  async selectPosition(position: string) {
    await this.positionOption.click();
    logger.info(`Selected position: ${position}`);
  }

  // State selection
  async selectState1() {
    await this.state1Button.click();
    logger.info('Selected State 1');
  }

  async selectState2() {
    try {
      logger.info('Starting State 2 selection process');
      
      // First wait for the banner template to load completely
      logger.info('Waiting for banner template to load...');
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000); // Give banner time to render
      
      // Check if State 2 accordion already exists and is expanded
      const state2AccordionExpanded = await this.page.locator('[data-testid="banner-editor-container-2"]').isVisible();
      logger.info(`State 2 content already visible: ${state2AccordionExpanded}`);
      
      if (state2AccordionExpanded) {
        logger.info('State 2 content is already expanded, no need to click');
        return;
      }
      
      // Wait for the State 2 accordion button to be available
      logger.info('Waiting for State 2 accordion button...');
      await this.state2Button.waitFor({ state: 'visible', timeout: 10000 });
      logger.info('State 2 accordion button is visible');
      
      // Check if it's expanded using aria-expanded attribute
      const isExpanded = await this.state2Button.getAttribute('aria-expanded');
      logger.info(`State 2 accordion current expanded state: ${isExpanded}`);
      
      if (isExpanded === 'true') {
        logger.info('State 2 accordion is already expanded, skipping click');
        return;
      }
      
      // Click State 2 accordion button to expand it (this will collapse State 1)
      logger.info('Clicking State 2 accordion to expand...');
      await this.state2Button.click();
      logger.info('Clicked State 2 accordion');
      
      // Wait for accordion animation to complete
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000);
      
      // Verify State 2 content is now visible
      const isContentVisible = await this.page.locator('[data-testid="banner-editor-container-2"]').isVisible();
      logger.info(`State 2 content visible after click: ${isContentVisible}`);
      
      if (!isContentVisible) {
        logger.warn('State 2 content not visible after first click, waiting more...');
        await this.page.waitForTimeout(2000);
        
        const retryVisible = await this.page.locator('[data-testid="banner-editor-container-2"]').isVisible();
        logger.info(`State 2 content visible after wait: ${retryVisible}`);
      }
      
      logger.info('State 2 selection process completed successfully');
    } catch (error) {
      logger.error('Failed to select State 2:', error);
      throw error;
    }
  }

  async modifyState1OfferText(offerText?: string) {
    if (offerText) {
      await this.selectState1();
      await this.state1OfferText.click();
      await this.titleTextInput.fill(offerText);
      await this.clickApplyButton();
      logger.info(`Modified State 1 offer text to: ${offerText}`);
      // Switch back to state2 after modifying state1
      await this.selectState2();
      logger.info('Switched back to State 2 after modifying State 1');
    }
  }
} 