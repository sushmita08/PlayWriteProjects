import { devices } from '@playwright/test';

/**
 * Device types aligned with application's ActionChannel type
 */
export type ActionChannel = 'desktopWeb' | 'mobileWeb';

/**
 * Device types aligned with application's TargetDeviceType enum
 */
export enum TargetDeviceType {
  DESKTOP_WEB = "desktopWeb",
  MOBILE_WEB = "mobileWeb",
  TABLET_WEB = "tabletWeb"
}

/**
 * Device configuration interface
 */
interface DeviceConfig {
  viewport: { width: number; height: number };
  deviceScaleFactor: number;
  isMobile: boolean;
  hasTouch: boolean;
  userAgent?: string;
}

/**
 * Available device configurations for testing
 * Grouped by target device type
 */
export const deviceConfigs = {
  [TargetDeviceType.DESKTOP_WEB]: {
    default: {
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false
    },
    large: {
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false
    }
  },
  [TargetDeviceType.MOBILE_WEB]: {
    iPhone13: devices['iPhone 13'],
    iPhone12: devices['iPhone 12'],
    Pixel5: devices['Pixel 5'],
    GalaxyS9Plus: devices['Galaxy S9+']
  },
  [TargetDeviceType.TABLET_WEB]: {
    iPad: devices['iPad (gen 7)'],
    iPadPro: devices['iPad Pro 11'],
    GalaxyTab: devices['Galaxy Tab S4']
  }
};

/**
 * Default device settings that apply to all devices
 * These settings match the application's default configuration
 */
export const defaultDeviceSettings = {
  locale: 'en-US',
  timezoneId: 'America/Los_Angeles'
};

/**
 * Helper types for device names
 */
export type DeviceName<T extends TargetDeviceType> = keyof typeof deviceConfigs[T];

/**
 * Get a device configuration by type and name
 */
export function getDeviceConfig<T extends TargetDeviceType>(
  type: T,
  name: DeviceName<T>
): DeviceConfig {
  const config = deviceConfigs[type][name] as DeviceConfig;
  if (!config) {
    throw new Error(`Device configuration not found for type: ${String(type)}, name: ${String(name)}`);
  }
  return config;
}
