import { Page, Request, Route, Response } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class NetworkInterceptor {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Mock API Response
   * @param urlPattern - API endpoint pattern to intercept
   * @param mockData - JSON mock response
   * @param status - HTTP status code (default: 200)
   */
  async mockResponse(urlPattern: string, mockData: object, status: number = 200) {
    await this.page.route(urlPattern, async (route: Route) => {
      logger.info(`🔹 Mocking response for: ${urlPattern}`);
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(mockData),
      });
    });
  }

  /**
   * Capture API Request Payload
   * @param urlPattern - API endpoint pattern to validate
   * @returns Captured payload
   */
  async captureRequestPayload(urlPattern: string): Promise<any> {
    return new Promise((resolve) => {
      this.page.on('request', (request: Request) => {
        if (request.url().includes(urlPattern)) {
          const payload = request.postDataJSON();
          logger.info(`📝 Captured Request Payload: ${JSON.stringify(payload, null, 2)}`);
          resolve(payload);
        }
      });
    });
  }

  /**
   * Capture API Response and Validate
   * @param urlPattern - API endpoint pattern
   * @returns Captured response JSON
   */
  async captureResponse(urlPattern: string): Promise<any> {
    return new Promise((resolve) => {
      this.page.on('response', async (response: Response) => {
        if (response.url().includes(urlPattern)) {
          const responseData = await response.json();
          logger.info(`✅ Captured API Response: ${JSON.stringify(responseData, null, 2)}`);
          resolve(responseData);
        }
      });
    });
  }
}
