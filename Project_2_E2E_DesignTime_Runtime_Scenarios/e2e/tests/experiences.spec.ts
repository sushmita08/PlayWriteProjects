import { test, expect } from '@playwright/test';
import { ExperiencesPage } from '@e2e/pages/ExperiencesPage';

test.describe('Experiences Tab Tests', () => {
  test('Verify user can view experinces and select date range', async ({ page }) => {
    const experiencesPage = new ExperiencesPage(page);

    await experiencesPage.navigateToExperience();
    await experiencesPage.createExperience();
    await experiencesPage.openCalendar();
    await experiencesPage.selectThisWeek();

    // Add assertions if needed
    expect(await experiencesPage.thisWeekButton.isVisible()).toBeTruthy();
  });
});
