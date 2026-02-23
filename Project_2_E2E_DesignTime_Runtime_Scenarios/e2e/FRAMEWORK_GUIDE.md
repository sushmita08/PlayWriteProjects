# Playwright E2E Testing Framework Guide

This guide provides comprehensive documentation for using and extending our Playwright E2E testing framework.

## Table of Contents
1. [Framework Architecture](#framework-architecture)
2. [Getting Started](#getting-started)
3. [Test Structure and Organization](#test-structure-and-organization)
4. [Page Object Model](#page-object-model)
5. [Actions and Steps](#actions-and-steps)
6. [Test Data Management](#test-data-management)
7. [Visual Testing](#visual-testing)
8. [API Testing](#api-testing)
9. [Performance Testing](#performance-testing)
10. [Test Environment Management](#test-environment-management)
11. [Reporting](#reporting)
12. [CI/CD Integration](#cicd-integration)
13. [Extending the Framework](#extending-the-framework)
14. [Troubleshooting](#troubleshooting)

## Framework Architecture

Our testing framework is built on Playwright and follows a modular architecture with the following components:

```
e2e/
├── tests/                   # Test files
│   ├── design-time/         # Design-time tests
│   └── runtime/             # Runtime tests
├── pages/                   # Page Object Model files
├── actions/                 # Granular, reusable operations
│   ├── design-time/         # Design-time actions
│   └── runtime/             # Runtime actions
├── steps/                   # High-level workflow steps
├── verifications/           # Test verification helpers
├── fixtures/                # Test setup and data
├── utils/                   # Utility functions
├── config/                  # Configuration files
├── reports/                 # Test reports
└── visual-snapshots/        # Visual test baselines
```

## Getting Started

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Installation
All dependencies are managed in the main project's package.json file. To set up:

1. Navigate to the main project folder:
   ```bash
   cd c2-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install browsers:
   ```bash
   npx playwright install
   ```

### Running Tests
1. Run all tests:
   ```bash
   npm run e2e
   ```

2. Run tests in UI mode:
   ```bash
   npm run e2e:ui
   ```

3. Run tests in headed mode:
   ```bash
   npm run e2e:headed
   ```

4. Run tests with debugging:
   ```bash
   npm run e2e:debug
   ```

5. Run specific test file:
   ```bash
   npx playwright test e2e/tests/path/to/file.spec.ts
   ```

6. Run tests with specific project configuration:
   ```bash
   npm run e2e:default  # Run with default project configuration
   npm run e2e:login    # Run login-specific tests
   ```

## Test Structure and Organization

### Test Categories
Our tests are organized into the following categories:

1. **Design-Time Tests**: Tests focusing on the creation and configuration of experiences
   - Located in `tests/design-time/`
   - Verify successful creation and configuration of experiences

2. **Runtime Tests**: Tests focusing on the execution and delivery of experiences
   - Located in `tests/runtime/`
   - Verify that experiences work correctly when delivered

### Test Files
Test files follow this naming convention:
- `feature.spec.ts` - Functional tests for a specific feature
- Location-based organization: `design-time/` or `runtime/` directories

### Test Structure
Each test file follows this structure:
```typescript
import { test, expect } from '@e2e/fixtures/testSetup';
import { SomePage } from '@e2e/pages/SomePage';
import { someStep } from '@e2e/steps/someStep';

test('should perform a specific action', async ({ authenticatedPage }) => {
  // Use high-level steps or direct page interactions
  const { resultName } = await someStep(authenticatedPage, config);
  
  // Assertions
  expect(something).toBeTruthy();
});
```

## Page Object Model

We use the Page Object Model pattern to encapsulate page interactions and make tests more maintainable.

### BasePage
All page objects extend from `BasePage` which provides common functionality:

```typescript
// Sample usage
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page, '/login'); // Pass the path to the constructor
  }

  async login(username, password) {
    // Implementation
  }
}
```

### Creating a New Page Object
1. Create a new file in `pages/` directory
2. Extend the `BasePage` class
3. Define locators at the top of the class
4. Implement methods for page interactions

## Actions and Steps

Our framework uses a two-level approach to test automation:

### Actions
Actions are granular, reusable functions that:
- Perform a specific task (e.g., configuring a banner element)
- Work with page objects to interact with the UI
- Return relevant data for further operations
- Are designed to be combined with other actions

Example:
```typescript
// From actions/design-time/configureBanner.ts
export async function addContainerElement(
  actionTab: ActionTabPage,
  config?: ContainerConfig
): Promise<void> {
  logger.info('Adding and configuring container element');
  
  // Implementation details
  await actionTab.addContainerElement();
  
  // Configure based on the provided config
  if (config) {
    await actionTab.setBackgroundColor(config.backgroundColor);
    // Additional configuration
  }
  
  logger.info('Container element added and configured');
}
```

### Steps
Steps are high-level workflows that:
- Combine multiple actions into a complete business process
- Handle the orchestration between actions
- Hide implementation details from test cases
- Make tests more readable and maintainable

Example:
```typescript
// From steps/createBannerExperience.ts
export async function createBannerExperience(
  page: Page,
  config: BannerExperienceConfig
): Promise<{ experienceName: string }> {
  logger.info('Starting banner experience creation workflow');
  
  // Step 1: Navigate to create experience
  const { experienceBuilder } = await navigateToCreateExperience(page);
  
  // Step 2: Configure target tab
  const { experienceName } = await configureExperienceTargetTab(page, config.baseConfig);
  
  // Additional steps and configuration
  
  return { experienceName };
}
```

## Test Data Management

We use a combination of configuration objects and factory patterns for test data management.

### Configuration Objects
Tests use typed configuration objects to set up test scenarios:

```typescript
// Example configuration for creating a banner experience
const config: BannerExperienceConfig = {
  baseConfig: {
    name: `Test Banner Experience ${Date.now()}`,
    trigger: 'Sample Event'
  },
  bannerConfig: {
    containerConfig: {
      backgroundColor: '#f5f5f5',
      borderColor: '#dddddd',
      borderWidth: '2',
      borderRadius: '8'
    }
    // Additional configuration
  }
};
```

## Visual Testing

We use Playwright's built-in screenshot comparison for visual testing.

### Creating Visual Tests
```typescript
import { compareScreenshot } from '@e2e/utils/visualComparison';

test('page should match visual baseline', async ({ page }) => {
  // Navigate to the page
  await compareScreenshot(page, 'page_name', {
    fullPage: true,
    maskSelectors: ['.dynamic-content'],
  });
});
```

### Updating Visual Baselines
```bash
npx playwright test --update-snapshots
```

## API Testing

We implement API testing through both network interception and direct API client usage.

### Network Interception
```typescript
import { NetworkInterceptor } from '@e2e/utils/networkInterception';

test('should make the correct API call', async ({ authenticatedPage }) => {
  const networkInterceptor = new NetworkInterceptor(authenticatedPage);
  
  // Start listening for API requests & responses
  const requestPayloadPromise = networkInterceptor.captureRequestPayload('/api/endpoint');
  
  // Perform UI action that triggers API call
  await page.getByRole('button', { name: 'Submit' }).click();
  
  // Validate the request payload
  const requestPayload = await requestPayloadPromise;
  expect(requestPayload).toContain(expectedData);
});
```

## Performance Testing

We collect performance metrics during test runs.

### Creating Performance Tests
```typescript
import { getPerformanceMetrics } from '@e2e/utils/performanceMetrics';

test('page should load quickly', async ({ page }) => {
  // Navigate to the page
  const metrics = await getPerformanceMetrics(page);
  
  expect(metrics.navigationTime).toBeLessThan(3000);
});
```

## Test Environment Management

We support multiple test environments through configuration.

### Environment Configuration
- Located at `config/env.ts`
- Supports dev, staging, and production environments
- Uses dotenv for environment variables

### Environment Variables
Create an `.env` file in the e2e directory with relevant configuration:

```
# Test Environment - dev, staging, prod
TEST_ENV=dev

# Environment Credentials
DEV_USERNAME=username
DEV_PASSWORD=password
DEV_BASE_URL=http://localhost:5173
```

## Reporting

We use multiple reporting formats:

### Allure Reporting
```bash
npm run e2e:report
```

### HTML Reports
Located in `e2e/reports/html-report` after test runs. View with:
```bash
npx playwright show-report e2e/reports/html-report
```

## CI/CD Integration

Our framework is designed to work with CI/CD systems.

### GitHub Actions Example
```yaml
name: E2E Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - name: Install dependencies
        run: |
          cd c2-frontend
          npm install
          npx playwright install --with-deps
      - name: Run tests
        run: |
          cd c2-frontend
          npm run e2e:clean
          npm run e2e
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v2
        with:
          name: playwright-report
          path: c2-frontend/e2e/reports/html-report
```

## Extending the Framework

### Adding New Steps
1. Create a new file in `steps/` directory
2. Import necessary actions
3. Implement the high-level workflow
4. Export the step function with proper TypeScript types

### Adding New Actions
1. Create or modify files in the `actions/` directory
2. Implement granular, reusable functions
3. Use page objects for UI interactions
4. Return relevant data for use in steps or tests

### Adding New Page Objects
1. Create a new file in `pages/` directory
2. Extend the `BasePage` class
3. Implement page-specific methods

## Troubleshooting

### Common Issues

#### Test Instability
- Use proper wait strategies (avoid fixed timeouts when possible)
- Ensure locators are robust and unique
- Use retry logic for flaky operations

#### Duplicate Test Runs
- Check for test.only() in your test files
- Ensure you're not using multiple versions of Playwright
- Run tests from the correct directory level

#### Authentication Issues
- Verify that the session state is being saved correctly
- Check environment variables for credentials
- Ensure the globalSetup is completing successfully 