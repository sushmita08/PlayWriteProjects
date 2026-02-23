import { AllureReporterOptions } from 'allure-playwright';
import { Status } from 'allure-js-commons';

/**
 * Custom Allure configuration to include project information in reports
 */
export const allureConfig: AllureReporterOptions = {
  detail: true, // Will be overridden in the playwright config
  outputFolder: './e2e/reports/allure-results',
  suiteTitle: false,
  environmentInfo: {
    framework: 'Playwright',
    language: 'TypeScript',
    application: 'ZineOne C2 Frontend',
  },
  categories: [
    {
      name: 'Authentication Issues',
      messageRegex: '.*Authentication.*|.*login.*',
      matchedStatuses: [Status.FAILED],
    },
    {
      name: 'Network Issues',
      messageRegex: '.*network.*|.*API.*|.*timeout.*',
      matchedStatuses: [Status.BROKEN],
    },
    {
      name: 'UI Element Issues',
      messageRegex: '.*Element.*|.*visible.*|.*click.*|.*find.*',
      matchedStatuses: [Status.FAILED],
    },
  ]
};

/**
 * Get enhanced Allure configuration with project information
 * @param projectName The current Playwright project name
 */
export function getAllureConfig(projectName: string): AllureReporterOptions {
  return {
    ...allureConfig,
    environmentInfo: {
      ...allureConfig.environmentInfo,
      project: projectName,
    }
  };
}

/**
 * Set the project label globally via environment variable before test run:
 * process.env.ALLURE_LABEL_project = projectName;
 */ 