import { LaunchOptions, BrowserContext, Browser, chromium } from '@playwright/test';
import { 
  deviceConfigs, 
  defaultDeviceSettings, 
  TargetDeviceType,
  DeviceName,
  getDeviceConfig 
} from '@e2e/config/devices';

/**
 * Browser configuration utility to handle different launch modes and devices
 */
export const browserConfig = {
  getLaunchOptions(forceHeadless = false): LaunchOptions {
    return {
      headless: forceHeadless ? true : process.env.HEADLESS !== 'false',
    };
  },

  /**
   * Create a context for a specific device
   * @param browser - Browser instance
   * @param type - Target device type (DESKTOP_WEB, MOBILE_WEB, TABLET_WEB)
   * @param name - Name of the device from deviceConfigs
   */
  async createDeviceContext<T extends TargetDeviceType>(
    browser: Browser, 
    type: T, 
    name: DeviceName<T>
  ): Promise<BrowserContext> {
    const deviceConfig = getDeviceConfig(type, name);
    return await browser.newContext({
      ...deviceConfig,
      ...defaultDeviceSettings
    });
  },

  /**
   * Launch browser for afterAll hooks (always headless)
   */
  async launchForAfterAll(): Promise<Browser> {
    return chromium.launch(browserConfig.getLaunchOptions(true));
  },

  async launchForTests(): Promise<Browser> {
    return chromium.launch(browserConfig.getLaunchOptions(false));
  }
};
