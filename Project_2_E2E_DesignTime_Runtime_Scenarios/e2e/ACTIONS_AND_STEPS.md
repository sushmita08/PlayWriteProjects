# Actions and Steps Framework

This document explains the actions and steps framework for organizing test cases in the Playwright e2e testing suite.

## Overview

Our e2e tests follow a modular architecture with three main components:

1. **Page Objects**: Represent UI components and screens
2. **Actions**: Granular, reusable operations that perform specific tasks
3. **Steps**: High-level workflows that combine multiple actions into business processes

This structure allows us to:
- Separate design-time and runtime test cases
- Create reusable components for common workflows
- Make tests more maintainable and readable

## Directory Structure

```
e2e/
├── tests/                    # Test files
│   ├── design-time/          # Design-time tests
│   │   └── experienceBuilder.spec.ts
│   ├── runtime/              # Runtime tests
│   │   └── experienceExecution.spec.ts
│   └── feature.spec.ts       # General feature tests
│
├── actions/                  # Reusable atomic actions
│   ├── design-time/          # Design-time actions
│   │   ├── createExperience.ts
│   │   ├── configureBanner.ts
│   │   └── configureSchedule.ts
│   └── runtime/              # Runtime actions
│       └── verifyExecution.ts
│
├── steps/                    # High-level workflows
│   ├── createBannerExperience.ts
│   └── createTrigger.ts
│
├── verifications/            # Test verification helpers
│   └── experienceVerification.ts
│
├── pages/                    # Page Object Model files
```

## Key Concepts

### Actions

Actions are granular, reusable functions that:
- Perform a specific task (e.g., configuring a banner element)
- Work with page objects to interact with the UI
- Return relevant data for further operations
- Are designed to be combined with other actions

Example of an action:

```typescript
// From actions/design-time/configureBanner.ts
export async function addContainerElement(
  actionTab: ActionTabPage,
  config?: ContainerConfig
): Promise<void> {
  logger.info('Adding and configuring container element');
  
  // Call the page object method to add a container
  await actionTab.addContainerElement();

  // Configure the container if config is provided
  if (config) {
    if (config.backgroundColor) {
      await actionTab.setBackgroundColor(config.backgroundColor);
    }
    if (config.borderColor) {
      await actionTab.setBorderColor(config.borderColor);
    }
    if (config.borderWidth) {
      await actionTab.setBorderWidth(config.borderWidth);
    }
    if (config.borderRadius) {
      await actionTab.setBorderRadius(config.borderRadius);
    }
    if (config.fontSize) {
      await actionTab.setFontSize(config.fontSize);
    }
    if (config.textColor) {
      await actionTab.setTextColor(config.textColor);
    }
  }
  
  // Apply the changes
  await actionTab.clickApplyButton();
  
  logger.info('Container element added and configured');
}
```

### Steps

Steps are high-level workflows that:
- Combine multiple actions into a complete business process
- Handle the orchestration between actions
- Hide implementation details from test cases
- Make tests more readable and maintainable

Example of a step:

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
  
  // Step 3: Navigate to and configure action tab
  const actionTab = await navigateToActionTab(page, experienceBuilder);
  
  // Add and configure container element
  if (config.bannerConfig.containerConfig) {
    await addContainerElement(actionTab, config.bannerConfig.containerConfig);
  } else {
    await addContainerElement(actionTab, {
      backgroundColor: '#f5f5f5',
      borderColor: '#dddddd',
      borderWidth: '2',
      borderRadius: '8',
      fontSize: '12',
      textColor: '#333333'
    });
  }
  
  // Additional configuration steps for text elements, buttons, etc.
  
  // Step 4: Navigate to and configure schedule tab
  if (config.scheduleConfig) {
    const scheduleTab = await navigateToScheduleTab(page, experienceBuilder);
    await configureSchedule(scheduleTab, config.scheduleConfig);
  } else {
    // Use default schedule config
    const scheduleTab = await navigateToScheduleTab(page, experienceBuilder);
    await configureSchedule(scheduleTab, {
      cooldownPeriod: {
        triggerEvent: 'Offer is issued',
        value: '2',
        unit: 'Days'
      }
    });
  }
  
  // Step 5: Publish the experience
  await publishExperience(page, experienceBuilder);
  
  // Step 6: Verify the experience was published if requested
  if (config.verifyPublished !== false) {
    await verifyExperiencePublished(page, experienceName);
  }
  
  logger.info(`Banner experience "${experienceName}" created successfully`);
  
  return { experienceName };
}
```

## Separation of Design-Time and Runtime Tests

Tests are separated into:

1. **Design-Time Tests**: Focus on the creation and configuration of experiences
   - Located in `tests/design-time/`
   - Use actions from `actions/design-time/`
   - Example: Creating and configuring a banner experience

```typescript
// tests/design-time/experienceBuilder.spec.ts
test('Create a banner experience with default settings', async ({ authenticatedPage }) => {
  const { experienceName } = await createBannerExperience(
    authenticatedPage,
    {
      baseConfig: {
        name: `Default Banner Experience ${Date.now()}`,
        trigger: 'Sample Event'
      },
      bannerConfig: {},
      verifyPublished: true
    }
  );
  
  logger.info(`Banner experience "${experienceName}" created and verified`);
});
```

2. **Runtime Tests**: Focus on the execution and delivery of experiences
   - Located in `tests/runtime/`
   - Use actions from `actions/runtime/`
   - Example: Verifying a banner displays correctly to end users

```typescript
// tests/runtime/experienceExecution.spec.ts
test('Create and verify banner execution', async ({ authenticatedPage }) => {
  // Create a test experience
  const { experienceName } = await createBannerExperience(
    authenticatedPage,
    { /* configuration */ }
  );
  
  // Verify the experience is delivered correctly
  // This could involve navigating to a test site, triggering an event, etc.
});
```

## Using Configuration Objects

Configuration objects provide a flexible way to customize actions and steps:

```typescript
// Example of creating a banner experience with custom settings
const { experienceName } = await createBannerExperience(
  authenticatedPage,
  {
    baseConfig: {
      name: `Custom Banner Experience ${Date.now()}`,
      trigger: 'Sample Event'
    },
    bannerConfig: {
      containerConfig: {
        backgroundColor: '#e8f4ff',
        borderColor: '#0066cc',
        borderWidth: '3',
        borderRadius: '10'
      },
      textConfig: {
        text: 'Exclusive Deal!',
        textColor: '#0066cc',
        fontSize: '28'
      },
      buttonConfig: {
        text: 'Get Discount',
        backgroundColor: '#ff6600',
        textColor: '#ffffff',
        borderRadius: '6'
      },
      offer: '20% off',
      allocation: '75',
      position: 'Top'
    },
    scheduleConfig: {
      cooldownPeriod: {
        triggerEvent: 'Offer is issued',
        value: '5',
        unit: 'Days'
      }
    },
    verifyPublished: true
  }
);
```

## Verifications

Dedicated verification functions help ensure test results are as expected:

```typescript
// verifications/experienceVerification.ts
export async function verifyExperiencePublished(page: Page, experienceName: string): Promise<void> {
  logger.info(`Verifying that experience "${experienceName}" is published`);
  
  // Verify we're on the experiences list page
  await expect(page).toHaveURL(/.*\/experience/);
  
  // Verify the experience exists
  await verifyExperienceExists(page, experienceName);
  
  // Open the experience to verify details
  await page.getByRole('link', { name: experienceName }).click();
  await page.waitForTimeout(2000); // Wait for page to load
  
  // Verify we're on the experience details page
  await expect(page.getByText(experienceName)).toBeVisible();
  
  logger.info(`Experience "${experienceName}" is published successfully`);
}
```

## Creating New Actions and Steps

### Creating a New Action

1. Identify the specific task the action will perform
2. Place it in the appropriate directory (`design-time` or `runtime`)
3. Create the function with proper TypeScript types
4. Use page objects for UI interactions
5. Add appropriate logging

Example:
```typescript
// actions/design-time/configureAudience.ts
export interface AudienceConfig {
  name: string;
  rules?: Rule[];
}

export async function selectAudience(
  targetTab: TargetTabPage,
  audienceName: string
): Promise<void> {
  logger.info(`Selecting audience: ${audienceName}`);
  await targetTab.selectAudience(audienceName);
  logger.info(`Selected audience: ${audienceName}`);
}
```

### Creating a New Step

1. Identify the high-level workflow
2. Import the necessary actions
3. Implement the workflow as a function
4. Use configuration objects to make it flexible
5. Return any data needed by tests

Example:
```typescript
// steps/createAudienceSegment.ts
export async function createAudienceSegment(
  page: Page,
  config: AudienceConfig
): Promise<{ audienceName: string }> {
  logger.info('Starting audience segment creation workflow');
  
  // Implementation using multiple actions
  
  return { audienceName: config.name };
}
```

## Troubleshooting Common Issues

### Test Instability

- Make sure your actions have adequate waits or expectations before proceeding
- Use `await expect(element).toBeVisible()` instead of hard timeouts
- Add retry logic for particularly flaky operations

### Debugging Actions and Steps

- Add detailed logging to trace execution flow
- Use the `--debug` flag to watch execution in real-time
- Break complex steps into smaller actions for easier debugging 