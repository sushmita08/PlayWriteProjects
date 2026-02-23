/**
 * Actions for configuring experience schedule
 */
import { Page } from '@playwright/test';
import { ScheduleTabPage } from '@e2e/pages/ScheduleTabPage';
import { ExperienceBuilderPage } from '@e2e/pages/ExperienceBuilderPage';
import logger from '@e2e/utils/logger';

export interface ScheduleConfig {
  startDate?: {
    day: number;
    month: number;
    year: number;
    hours?: number;
    minutes?: number;
  };
  endDate?: {
    day: number;
    month: number;
    year: number;
  };
  startTime?: string;
  endTime?: string;
  isAllDay?: boolean;
  cooldownPeriod?: {
    triggerEvent: string;
    value: string;
    unit: string;
  };
}

/**
 * Navigate to the Schedule tab in the Experience Builder
 */
export async function navigateToScheduleTab(
  page: Page,
  experienceBuilder: ExperienceBuilderPage
): Promise<ScheduleTabPage> {
  logger.info('Navigating to Schedule tab');
  
  // Initialize schedule tab
  const scheduleTab = new ScheduleTabPage(page);
  
  // Navigate to Schedule tab
  await experienceBuilder.navigateToScheduleTab();
  
  logger.info('Navigated to Schedule tab');
  return scheduleTab;
}

/**
 * Configure the start date for an experience
 */
export async function configureStartDate(
  scheduleTab: ScheduleTabPage,
  startDate: {
    day: number;
    month: number;
    year: number;
  }
): Promise<void> {
  logger.info(`Configuring start date: ${startDate.month}/${startDate.day}/${startDate.year}`);
  
  await scheduleTab.selectStartDate(startDate.day, startDate.month, startDate.year);
  
  logger.info('Start date configured');
}

/**
 * Configure the end date for an experience
 */
export async function configureEndDate(
  scheduleTab: ScheduleTabPage,
  endDate: {
    day: number;
    month: number;
    year: number;
  }
): Promise<void> {
  logger.info(`Configuring end date: ${endDate.month}/${endDate.day}/${endDate.year}`);
  
  await scheduleTab.selectEndDate(endDate.day, endDate.month, endDate.year);
  
  logger.info('End date configured');
}

/**
 * Configure time settings for an experience
 */
export async function configureTimeSettings(
  scheduleTab: ScheduleTabPage,
  isAllDay: boolean,
  startTime?: string,
  endTime?: string
): Promise<void> {
  logger.info(`Configuring time settings: isAllDay=${isAllDay}`);
  
  // Set all day toggle
  await scheduleTab.toggleAllDay(isAllDay);
  
  // If not all day and times are provided, set start and end times
  if (!isAllDay) {
    if (startTime) {
      await scheduleTab.setStartTime(startTime);
    }
    
    if (endTime) {
      await scheduleTab.setEndTime(endTime);
    }
  }
  
  logger.info('Time settings configured');
}

/**
 * Configure the cooldown period for an experience
 */
export async function configureCooldownPeriod(
  scheduleTab: ScheduleTabPage,
  cooldownConfig: {
    triggerEvent: string;
    value: string;
    unit: string;
  }
): Promise<void> {
  logger.info(`Configuring cooldown period: ${cooldownConfig.value} ${cooldownConfig.unit} after ${cooldownConfig.triggerEvent}`);
  
  await scheduleTab.configureCooldownPeriod(
    cooldownConfig.triggerEvent,
    cooldownConfig.value,
    cooldownConfig.unit
  );
  
  logger.info('Cooldown period configured');
}

/**
 * Configure the schedule for an experience
 */
export async function configureSchedule(
  scheduleTab: ScheduleTabPage,
  config: ScheduleConfig
): Promise<void> {
  logger.info('Configuring schedule');
  
  // Configure start date if provided
  if (config.startDate) {
    const date = new Date();
    date.setFullYear(config.startDate.year);
    date.setMonth(config.startDate.month - 1); // JavaScript months are 0-based
    date.setDate(config.startDate.day);
    date.setHours(config.startDate.hours || date.getHours());
    date.setMinutes(config.startDate.minutes || date.getMinutes());
    await scheduleTab.setStartDateAndTime(date);
  }
  
  // Configure end date if provided
  if (config.endDate) {
    await configureEndDate(scheduleTab, config.endDate);
  }
  
  // Configure time settings if relevant options provided
  if (config.isAllDay !== undefined || config.startTime || config.endTime) {
    await configureTimeSettings(
      scheduleTab, 
      config.isAllDay || false,
      config.startTime,
      config.endTime
    );
  }
  
  // Configure cooldown period if provided
  if (config.cooldownPeriod) {
    await configureCooldownPeriod(scheduleTab, config.cooldownPeriod);
  }
  
  logger.info('Schedule configured');
} 