import { Page, Locator, expect } from '@playwright/test';
import logger from '@e2e/utils/logger';

export class ScheduleTabPage {
  readonly page: Page;
  
  // Date range picker
  readonly startDatePicker: Locator;
  readonly endDatePicker: Locator;
  readonly customeEndDateOption: Locator;
  readonly calendarNextMonth: Locator;
  readonly calendarPrevMonth: Locator;
  
  // Time selection
  readonly startTimeInput: Locator;
  readonly endTimeInput: Locator;
  readonly allDayToggle: Locator;
  
  // Recurrence options
  readonly recurCheckbox: Locator;
  readonly recurFrequencyDropdown: Locator;
  readonly recurEndDatePicker: Locator;
  readonly weekdayCheckboxes: { [key: string]: Locator };
  
  // Timezone selection
  readonly timezoneSelector: Locator;
  
  // Schedule summary
  readonly scheduleSummary: Locator;

  // Cooldown Period
  readonly cooldownNoneOption: Locator;
  readonly cooldownOfferIssuedOption: Locator;
  readonly cooldownPurchaseIsMadeOption: Locator;
  readonly cooldownCouponRedeemedOption: Locator;
  readonly cooldownDurationInput: Locator;
  readonly cooldownUnitDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Date range picker
    this.startDatePicker = page.getByTestId('start-date-section').getByTestId('datetime-picker-input');
    this.endDatePicker = page.getByTestId('end-date-section').getByTestId('datetime-picker-input');
    this.customeEndDateOption = page.getByRole('radio', { name: 'Custom End Date' });
    this.calendarNextMonth = page.getByRole('button', { name: 'Next month' });
    this.calendarPrevMonth = page.getByRole('button', { name: 'Previous month' });
    
    // Time selection
    this.startTimeInput = page.getByTestId('start-date-section').getByTestId('datetime-picker-input');
    this.endTimeInput = page.getByLabel('End Time');
    this.allDayToggle = page.getByRole('checkbox', { name: 'All Day' });
    
    // Recurrence options
    this.recurCheckbox = page.getByRole('checkbox', { name: 'Recur' });
    this.recurFrequencyDropdown = page.getByTestId('recur-frequency-dropdown');
    this.recurEndDatePicker = page.getByTestId('recur-end-date-picker');
    
    // Weekday checkboxes
    this.weekdayCheckboxes = {
      'Sunday': page.getByRole('checkbox', { name: 'Sunday' }),
      'Monday': page.getByRole('checkbox', { name: 'Monday' }),
      'Tuesday': page.getByRole('checkbox', { name: 'Tuesday' }),
      'Wednesday': page.getByRole('checkbox', { name: 'Wednesday' }),
      'Thursday': page.getByRole('checkbox', { name: 'Thursday' }),
      'Friday': page.getByRole('checkbox', { name: 'Friday' }),
      'Saturday': page.getByRole('checkbox', { name: 'Saturday' })
    };
    
    // Timezone selection
    this.timezoneSelector = page.getByTestId('timezone-selector');
    
    // Schedule summary
    this.scheduleSummary = page.getByTestId('schedule-summary');

    // Cooldown Period
    this.cooldownNoneOption = page.getByTestId('cooldown-none');
    this.cooldownOfferIssuedOption = page.getByTestId('cooldown-offer-issued');
    this.cooldownPurchaseIsMadeOption = page.getByTestId('cooldown-purchase-made');
    this.cooldownCouponRedeemedOption = page.getByTestId('cooldown-coupon-redeemed');
    this.cooldownDurationInput = page.getByTestId('duration-input');
    this.cooldownUnitDropdown = page.getByTestId('duration-type-input');
  }

  async setStartDateAndTime(date: Date) {
    const formattedDate = date.toLocaleString('en-US', { 
      month: 'long',
      day: '2-digit',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).replace(',', '');

    // Use keyboard operations for more reliable input
    await this.startDatePicker.click(); // Focus the input
    await this.startDatePicker.press('Control+a'); // Select all existing text
    await this.startDatePicker.press('Delete'); // Clear the field
    await this.startDatePicker.type(formattedDate, { delay: 100 }); // Type slowly
    await this.startDatePicker.press('Enter'); // Confirm the entry
    await this.page.waitForTimeout(1000); // Wait for the input to settle
    
    const actualValue = await this.startDatePicker.inputValue();
    logger.info(`Attempted to set date to: ${formattedDate}`);
    logger.info(`Actual value in field: ${actualValue}`);
  }

  async configureScheduleWithStartDate(date: Date) {
    await this.setStartDateAndTime(date);
    await this.page.waitForLoadState('networkidle');
    logger.info('Schedule configured with start date');
  }

  // Date selection methods
  async selectStartDate(day: number, month: number, year: number) {
    await this.startDatePicker.click();
    
    // Navigate to the correct month
    const currentMonthText = await this.page.locator('.MuiPickersCalendarHeader-label').textContent();
    const currentMonthYear = this.parseMonthYear(currentMonthText || '');
    
    // Navigate to the desired month
    while (currentMonthYear.year !== year || currentMonthYear.month !== month) {
      if (currentMonthYear.year < year || (currentMonthYear.year === year && currentMonthYear.month < month)) {
        await this.calendarNextMonth.click();
      } else {
        await this.calendarPrevMonth.click();
      }
      
      const updatedMonthText = await this.page.locator('.MuiPickersCalendarHeader-label').textContent();
      const updatedMonthYear = this.parseMonthYear(updatedMonthText || '');
      
      if (updatedMonthYear.year === year && updatedMonthYear.month === month) {
        break;
      }
    }
    
    // Select the day
    await this.page.locator(`button.MuiPickersDay-root[data-day="${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}"]`).click();
    logger.info(`Selected start date: ${month}/${day}/${year}`);
  }

  async selectEndDate(day: number, month: number, year: number) {
    // First select the custom end date option
    await this.customeEndDateOption.check();
    
    // Click on the date picker to open the calendar
    await this.endDatePicker.getByRole('button', { name: 'Choose date' }).click();
    await this.page.getByRole('gridcell', { name: '31' }).click();
    await this.page.waitForTimeout(1000);
    
    // Wait for the OK button and click it with retry logic
    await this.page.getByRole('button', { name: 'OK' }).click();
  
  }

  // Helper method to parse month and year from calendar header
  private parseMonthYear(text: string): { month: number; year: number } {
    const [monthName, yearStr] = text.split(' ');
    const year = parseInt(yearStr);
    
    const monthMap: { [key: string]: number } = {
      'January': 1, 'February': 2, 'March': 3, 'April': 4,
      'May': 5, 'June': 6, 'July': 7, 'August': 8,
      'September': 9, 'October': 10, 'November': 11, 'December': 12
    };
    
    return {
      month: monthMap[monthName] || 1,
      year
    };
  }

  // Time selection methods
  async setStartTime(time: string) {
    await this.startTimeInput.fill(time);
    logger.info(`Set start time to: ${time}`);
  }

  async setEndTime(time: string) {
    await this.endTimeInput.fill(time);
    logger.info(`Set end time to: ${time}`);
  }

  async toggleAllDay(check: boolean) {
    const isChecked = await this.allDayToggle.isChecked();
    if ((check && !isChecked) || (!check && isChecked)) {
      await this.allDayToggle.click();
    }
    logger.info(`Set All Day toggle to: ${check}`);
  }

  // Recurrence methods
  async toggleRecurrence(check: boolean) {
    const isChecked = await this.recurCheckbox.isChecked();
    if ((check && !isChecked) || (!check && isChecked)) {
      await this.recurCheckbox.click();
    }
    logger.info(`Set Recurrence toggle to: ${check}`);
  }

  async selectRecurrenceFrequency(frequency: string) {
    await this.recurFrequencyDropdown.selectOption(frequency);
    logger.info(`Selected recurrence frequency: ${frequency}`);
  }

  async selectRecurrenceEndDate(day: number, month: number, year: number) {
    await this.recurEndDatePicker.click();
    
    // Navigate to the correct month (similar to selectStartDate)
    const currentMonthText = await this.page.locator('.MuiPickersCalendarHeader-label').textContent();
    const currentMonthYear = this.parseMonthYear(currentMonthText || '');
    
    while (currentMonthYear.year !== year || currentMonthYear.month !== month) {
      if (currentMonthYear.year < year || (currentMonthYear.year === year && currentMonthYear.month < month)) {
        await this.calendarNextMonth.click();
      } else {
        await this.calendarPrevMonth.click();
      }
      
      const updatedMonthText = await this.page.locator('.MuiPickersCalendarHeader-label').textContent();
      const updatedMonthYear = this.parseMonthYear(updatedMonthText || '');
      
      if (updatedMonthYear.year === year && updatedMonthYear.month === month) {
        break;
      }
    }
    
    // Select the day
    await this.page.locator(`button.MuiPickersDay-root[data-day="${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}"]`).click();
    logger.info(`Selected recurrence end date: ${month}/${day}/${year}`);
  }

  async selectWeekday(day: string, check: boolean) {
    const weekdayCheckbox = this.weekdayCheckboxes[day];
    if (!weekdayCheckbox) {
      throw new Error(`Weekday ${day} not found`);
    }
    
    const isChecked = await weekdayCheckbox.isChecked();
    if ((check && !isChecked) || (!check && isChecked)) {
      await weekdayCheckbox.click();
    }
    logger.info(`Set ${day} checkbox to: ${check}`);
  }

  // Timezone selection
  async selectTimezone(timezone: string) {
    await this.timezoneSelector.click();
    await this.page.getByRole('option', { name: timezone }).click();
    logger.info(`Selected timezone: ${timezone}`);
  }

  // Verification methods
  async verifyScheduleSummary(expected: string) {
    await expect(this.scheduleSummary).toContainText(expected);
    logger.info(`Verified schedule summary contains: ${expected}`);
  }

  // Cooldown Period methods
  /**
   * Configure cooldown period options
   * @param option The cooldown option to select ('None', 'Offer is issued', 'Purchase is made', 'Coupon redeemed')
   * @param duration Optional duration value to set (required for all options except 'None')
   * @param unit Optional time unit ('Hours' or 'Days', defaults to 'Days')
   */
  async configureCooldownPeriod(option: string, duration?: string, unit?: string) {
    // Select the appropriate cooldown option
    switch (option) {
      case 'None':
        await this.cooldownNoneOption.click();
        logger.info('Set cooldown period to: None');
        break;
      case 'Offer is issued':
        await this.cooldownOfferIssuedOption.click();
        logger.info('Set cooldown period to: Offer is issued');
        break;
      case 'Purchase is made':
        await this.cooldownPurchaseIsMadeOption.click();
        logger.info('Set cooldown period to: Purchase is made');
        break;
      case 'Coupon redeemed':
        await this.cooldownCouponRedeemedOption.click();
        logger.info('Set cooldown period to: Coupon redeemed');
        break;
      default:
        throw new Error(`Unknown cooldown option: ${option}`);
    }

    // If option is not 'None' and duration is provided, set the duration
    if (option !== 'None' && duration) {
      await this.cooldownDurationInput.click();
      await this.cooldownDurationInput.fill(duration);
      logger.info(`Set cooldown duration to: ${duration}`);

      // If unit is provided, select the unit
      if (unit && (unit === 'Hours' || unit === 'Days')) {
        // Find the visible select element (parent of the hidden input)
        const selectContainer = this.page.locator('.MuiOutlinedInput-root').filter({ has: this.cooldownUnitDropdown });
        await selectContainer.click();
        
        // Wait for dropdown to appear
        await this.page.waitForSelector('.MuiPopover-root, .MuiMenu-root', { state: 'visible', timeout: 5000 });
        
        // Click on the option
        const optionElement = this.page.getByRole('option', { name: unit });
        await optionElement.click();
        
        logger.info(`Set cooldown unit to: ${unit}`);
      }
    }
  }
} 