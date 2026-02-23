import { Page } from '@playwright/test';

export async function getPerformanceMetrics(page: Page): Promise<Record<string, number | undefined | null>> {
  const metrics = await page.evaluate(() => ({
    loadTime: window.performance.timing.loadEventEnd - window.performance.timing.navigationStart,
    domContentLoaded: window.performance.timing.domContentLoadedEventEnd - window.performance.timing.navigationStart,
    firstPaint: performance.getEntriesByType('paint')[0]?.startTime,
    firstContentfulPaint: performance.getEntriesByType('paint')[1]?.startTime
  }));
  
  return metrics;
} 