import { test, expect } from '@e2e/fixtures/testSetup';
import { AudiencesPage } from '@e2e/pages/AudiencesPage';
import { NetworkInterceptor } from '@e2e/utils/networkInterception';
import logger from '@e2e/utils/logger';


test.describe('Audiences Page Tests', () => {
  let audiencePage: AudiencesPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    // Wait for the page to be fully loaded
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Verify we're on an authenticated page and not the login page
    const url = authenticatedPage.url();
    if (url.includes('login')) {
      logger.error('❌ Authentication failed: Test is on login page');
      throw new Error('Authentication state not loaded correctly. Redirected to login page.');
    }
    
    logger.info('✅ Authentication successful: Creating AudiencesPage');
    audiencePage = new AudiencesPage(authenticatedPage);
  });

  test('User should be able to create and save a new audience', async ({ authenticatedPage }) => {
    await audiencePage.navigateToAudiences();
    await audiencePage.createAndSaveAudience('Test 12');
    //expect(await authenticatedPage.getByRole('heading', { name: 'Test Audience' }).isVisible()).toBeTruthy();
  });

  test('User should be able to search for an audience', async ({ authenticatedPage }) => {
    await audiencePage.navigateToAudiences();
    await audiencePage.searchAudience('Test 12');
  
    // Verify audience is present
    const audienceLocator = authenticatedPage.locator('div').filter({ hasText: /^Test 12$/ }).first();
    await expect(audienceLocator).toBeVisible();
    logger.info('Successfully found audience: Test 12');
  });


  test('Verify the Audience metrics', async ({ authenticatedPage }) => {
    // Wait for a stable UI
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Navigate to the Audiences tab
    logger.info('Navigating to Audiences tab');
    await audiencePage.navigateToAudiences();
    
    // Wait for audience list to load
    await authenticatedPage.waitForTimeout(1000);
    
    // Click on the specific audience
    logger.info('Clicking on audience: Test 12');
    await audiencePage.clickAudience('Test 12');
    
    // Wait for metrics to load
    await authenticatedPage.waitForTimeout(2000);
    
    // Verify metrics against UI
    logger.info('Verifying metrics against UI');
    await audiencePage.verifyMetricsAgainstUI();
  });


  test('User should be able to edit an audience', async ({ authenticatedPage }) => {
    const networkInterceptor = new NetworkInterceptor(authenticatedPage);

    const apiEndpoint = '/data/segments/update';

    // Start listening for API requests & responses
    const requestPayloadPromise = networkInterceptor.captureRequestPayload(apiEndpoint);
    const responsePayloadPromise = networkInterceptor.captureResponse(apiEndpoint);

    // Edit Response
    await audiencePage.navigateToAudiences();
    await audiencePage.searchAudience('test 12');
    await audiencePage.editAudience();

    // Validate the request payload
    const requestPayload = await requestPayloadPromise;
    expect(requestPayload).toBeDefined();
    expect(requestPayload.rule).toContainEqual({
      field: 'z1_pdp_top_category_vector',
      operator: 'intersects',
      value: 'books~shoes',
    });
  
    // Validate the response payload
    const responsePayload = await responsePayloadPromise;
    expect(responsePayload).toBeDefined();
    expect(responsePayload).toEqual({
      summary: "Segment create/update done!",
      message: "Segment created/updated!",
      status: "success"
    });

    console.log('✅ Edit audience API request & response validation passed');
  });

  test('User should be able to verify the audit trail of an audience', async ({ authenticatedPage }) => {
    await audiencePage.navigateToAudiences();
    await audiencePage.searchAudience('test 12');
    await audiencePage.verifyAuditTrail();

    // Verify Audit Trail is visible
    await expect(authenticatedPage.locator('text=Audit Trail')).toBeVisible();
  });


  test('User should be able to delete an audience', async ({ authenticatedPage }) => {
    await audiencePage.navigateToAudiences();
    await audiencePage.searchAudience('test 12');
    await audiencePage.deleteAudience();

    // Verify audience deletion
    await audiencePage.verifyAudienceDeleted();
  });

});
