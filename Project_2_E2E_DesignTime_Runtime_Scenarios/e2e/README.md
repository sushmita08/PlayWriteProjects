# Playwright End-to-End Testing
This directory contains the Playwright test framework for the nexus frontend.

## 🎯 Test Directory Structure
e2e
├── 📂 tests               # Test cases
│   ├── login.spec.ts
│   ├── visual.spec.ts     # Visual regression tests
│   ├── performance.spec.ts # Performance tests
│   ├── api.spec.ts        # API tests
│   ├── accessibility.spec.ts # Accessibility tests
│
├── 📂 pages               # Page Object Model (POM) files
│   ├── LoginPage.ts
│   ├── BasePage.ts        # Base page with common methods
│   ├── components/        # Reusable component objects
│
├── 📂 config              # Environment configurations & setup
│   ├── env.ts            # Stores environment-specific variables
│   ├── globalSetup.ts    # Runs before tests start (e.g., login)
│   ├── globalTeardown.ts # Runs after tests (cleanup)
│   ├── visual.config.ts  # Visual testing configuration
│
├── 📂 utils               # Utility/helper functions
│   ├── logger.ts          # Winston logger
│   ├── networkInterception.ts # API mocking & interception
│   ├── performanceMetrics.ts # Performance testing utilities
│   ├── visualComparison.ts # Visual comparison utilities
│
├── 📂 fixtures            # Test setup, session storage, mock data, and API responses
│   ├── testSetup.ts       # Test hooks and shared setup logic
│   ├── testData/          # Test data factories and data sets
│   ├── apiResponses/      # Mock API responses
│
├── 📂 reports             # Test reports directory
│   ├── allure-results/    # Allure report data
│   ├── screenshots/       # Test screenshots
│   ├── performance/       # Performance metrics

## Installation
The dependencies for E2E testing are included in the main project's package.json.
To set up:

```bash
# From the main project directory
cd c2-frontend
npm install
npm run e2e:install-browsers
```

## Running Tests

### Run all tests:
```bash
npm run e2e
```

### Run specific test suites:
```bash
npm run e2e:visual     # Run visual tests
npm run e2e:api        # Run API tests 
npm run e2e:perf       # Run performance tests
npm run e2e:firefox    # Run in Firefox
npm run e2e:webkit     # Run in Safari
npm run e2e:mobile     # Run in mobile browsers
```

### Run tests in headed mode:
```bash
npm run e2e:headed
```

### Run tests in debug mode:
```bash
npm run e2e:debug
```

### Run tests with Allure reporting:
```bash
npm run e2e:ci         # Run tests with multiple reporters
npm run e2e:report     # Generate and open Allure report
```

## Test Environment Configuration
You can specify the test environment using the TEST_ENV environment variable:
```bash
TEST_ENV=staging npm run e2e
```

## Visual Testing
We use Playwright's built-in screenshot comparison for visual testing.
Visual baselines are stored in the `visual-snapshots` directory.

To update visual baselines:
```bash
npm run e2e:visual-update
```

## Test Data Management
Test data is generated using factory patterns and stored in fixtures/testData.
Data-driven tests can be configured in the relevant test files.

## Performance Metrics
Basic performance metrics are collected during test runs and stored in the reports/performance directory.




