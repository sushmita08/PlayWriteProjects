import { test, expect } from '@e2e/fixtures/testSetup';
import { ExperiencesPage } from '@e2e/pages/ExperiencesPage';
import { ExperienceBuilderPage } from '@e2e/pages/ExperienceBuilderPage';
import { TargetTabPage } from '@e2e/pages/TargetTabPage';
import { ActionTabPage } from '@e2e/pages/ActionTabPage';
import { ScheduleTabPage } from '@e2e/pages/ScheduleTabPage';
import logger from '@e2e/utils/logger';

test.describe('Experience Builder Flow Tests', () => {
  test('Create an experience with banner action', async ({ authenticatedPage }) => {
    // Wait for page to fully load
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Initialize page objects
    const experiencesPage = new ExperiencesPage(authenticatedPage);
    const experienceBuilder = new ExperienceBuilderPage(authenticatedPage);
    const targetTab = new TargetTabPage(authenticatedPage);
    const actionTab = new ActionTabPage(authenticatedPage);
    const scheduleTab = new ScheduleTabPage(authenticatedPage);
    
    // Wait for page to load before navigating
    await experiencesPage.waitForPageToLoad();
    
    // Step 1: Navigate to Experiences and create new experience
    await experiencesPage.navigateToExperience();
    await experiencesPage.createExperience();
    
    // Step 2: Target Tab - Fill in basic information
    const experienceName = `Test Banner Experience ${Date.now()}`;
    await targetTab.enterExperienceName(experienceName);
    await targetTab.selectTrigger('Sample Event');
    
    // Navigate to Action tab
    await experienceBuilder.navigateToActionTab();
    
    // Step 3: Action Tab - Configure banner action
    // Select banner action type
    await actionTab.selectBannerAction();

    // Configure desktop variation
    await actionTab.selectDeviceType('Desktop');
    
    // Add and configure container
    await actionTab.addContainerElement();
    await actionTab.setBackgroundColor('#f5f5f5');
    await actionTab.setBorderColor('#dddddd');
    await actionTab.setBorderWidth('2');
    await actionTab.setBorderRadius('8');
    await actionTab.setFontSize('12');
    await actionTab.setTextColor('#333333');
    await actionTab.clickApplyButton();

    // Add and configure text
    await actionTab.addTextElement();
    await actionTab.setElementText('Special Offer!');
    await actionTab.setTextColor('#333333');
    await actionTab.setFontSize('24');
    await actionTab.clickApplyButton();

    // Add and configure button
    await actionTab.addButtonElement();
    await actionTab.setButtonText('Shop Now');
    await actionTab.setBackgroundColor('#0066cc');
    await actionTab.setTextColor('#ffffff');
    await actionTab.setBorderRadius('4');
    await actionTab.clickApplyButton();

    // Configure settings
    await actionTab.setRenderFrequency('2');
    await actionTab.setCloseThreshold('2');
    await actionTab.selectOffer('10% off');
    await actionTab.selectAllocation('100');
    await actionTab.selectPosition('Center');       

    // Navigate to Schedule tab
    await experienceBuilder.navigateToScheduleTab();
     
    // Configure cooldown period
    await scheduleTab.configureCooldownPeriod('Offer is issued', '2', 'Days');

    // Publish the experience
    await experienceBuilder.clickPublish();
    await experienceBuilder.confirmPublish();
    
    // Verification - confirm we're back on experiences list page
    await expect(authenticatedPage).toHaveURL(/.*\/experience/);
    
    // Wait for 5 seconds to show that experience is created
    await authenticatedPage.waitForTimeout(5000);
    
    // Search for the newly created experience to verify it exists
    await authenticatedPage.getByRole('combobox', { name: 'Search' }).click();
    await authenticatedPage.getByRole('combobox', { name: 'Search' }).fill(experienceName);
    await authenticatedPage.waitForTimeout(2000);
    const experienceItem = authenticatedPage.getByRole('link', { name: experienceName });
    await expect(experienceItem).toBeVisible();
    logger.info('Experience created successfully');
    await authenticatedPage.getByRole('link', { name: experienceName }).click();
    await authenticatedPage.waitForTimeout(5000);
  });
}); 