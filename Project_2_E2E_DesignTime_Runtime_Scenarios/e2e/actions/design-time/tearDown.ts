import { Page } from '@playwright/test';
import { APIUtils } from '@e2e/utils/apiUtils';
import logger from '@e2e/utils/logger';
import { getEnv } from '@e2e/config/env';

export class TearDownActions {
  private readonly page: Page;
  private readonly apiUtils: APIUtils;
  private readonly env = getEnv();

  constructor(page: Page) {
    this.page = page;
    this.apiUtils = new APIUtils(page);
  }

  async deleteTriggerByName(triggerName: string): Promise<void> {
    try {
      // Get all triggers to find the ID
      const triggersData = await this.apiUtils.getTriggerById(this.env.nsInfo);
      
      // Find the trigger with matching name
      const trigger = triggersData.find((t: any) => t.name === triggerName);
      
      if (!trigger) {
        throw new Error(`Trigger with name ${triggerName} not found`);
      }

      // Delete the trigger
      await this.apiUtils.deleteTrigger(trigger.id, this.env.nsInfo);
      logger.info(`✅ Successfully completed trigger deletion flow for: ${triggerName}`);
    } catch (error) {
      logger.error(`❌ Failed to delete trigger: ${error}`);
      throw error;
    }
  }

  async deleteExperienceByName(experienceName: string): Promise<void> {
    try {
      // Get all experiences to find the ID
      const experiencesData = await this.apiUtils.getExperiences(this.env.nsInfo);
      
      // Find the experience with matching name in the nested structure
      const experience = experiencesData.find((e: any) => e.defitem.name === experienceName);
      
      if (!experience) {
        throw new Error(`Experience with name ${experienceName} not found`);
      }

      // Delete the experience using the ID from defitem
      await this.apiUtils.deleteExperience(experience.defitem.id, this.env.nsInfo);
      logger.info(`✅ Successfully completed experience deletion flow for: ${experienceName}`);
    } catch (error) {
      logger.error(`❌ Failed to delete experience: ${error}`);
      throw error;
    }
  }

  async deleteAudienceByName(audienceName: string): Promise<void> {
    try {
      // Get all audiences to find the ID
      const audiencesData = await this.apiUtils.getAudiences(this.env.nsInfo);
      
      // Find the audience with matching name
      const audience = audiencesData.find((a: any) => a.defitem.name === audienceName);
      
      if (!audience) {
        throw new Error(`Audience with name ${audienceName} not found`);
      }

      // Delete the audience
      await this.apiUtils.deleteAudience(audience.defitem.id, this.env.nsInfo);
      logger.info(`✅ Successfully completed audience deletion flow for: ${audienceName}`);
    } catch (error) {
      logger.error(`❌ Failed to delete audience: ${error}`);
      throw error;
    }
  }
}
