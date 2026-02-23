import { Page } from '@playwright/test';
import logger from '@e2e/utils/logger';
import { getEnv } from '@e2e/config/env';

const API_ENDPOINTS = {
  LOGIN: '/login',
  SIGNALS: {
    ALL: '/c2/data/signals/all',
    DELETE: '/c2/data/signals/delete'
  },
  EXPERIENCE: {
    ALL: '/c2/data/bx/experience/allInstances',
    DELETE: '/c2/data/bx/experience/delete'
  },
  SEGMENT: {
    ALL: '/c2/data/bx/segment/allInstances',
    DELETE: '/c2/data/bx/segments/delete'
  },
  SESSION: {
    END: '/c3/api/v1/endSession'
  }
} as const;

export class APIUtils {
  private readonly page: Page;
  private readonly env = getEnv();

  constructor(page: Page) {
    this.page = page;
  }

  private getApiUrl(endpoint: string): string {
    return `${this.env.baseURL}${endpoint}`;
  }

  async login(): Promise<void> {
    try {
      logger.info(`Attempting to login with username: ${this.env.username} and namespace: ${this.env.nsInfo}`);

      const response = await this.page.request.post(this.getApiUrl(API_ENDPOINTS.LOGIN), {
        params: {
          qa: 'true',
          namespace: this.env.nsInfo
        },
        headers: {
          'Content-Type': 'text/plain'
        },
        form: {
          userid: this.env.username,
          password: this.env.password
        }
      });

      if (response.status() !== 200) {
        const responseText = await response.text();
        logger.error(`Login failed with status ${response.status()} and response: ${responseText}`);
        throw new Error(`Login failed: ${responseText}`);
      }
      logger.info('✅ Login successful');
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  async getTriggerById(): Promise<any> {
    try {
      logger.info(`Fetching triggers for namespace: ${this.env.nsInfo}`);
      const response = await this.page.request.get(
        this.getApiUrl(API_ENDPOINTS.SIGNALS.ALL), {
        params: {
          namespace: this.env.nsInfo
        }
      }
      );

      const responseText = await response.text();

      if (response.status() !== 200) {
        throw new Error(`Failed to fetch trigger: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      logger.info(`✅ Successfully fetched ${data.length} triggers`);
      return data;
    } catch (error) {
      logger.error('Error fetching triggers:', error);
      throw error;
    }
  }

  async deleteTrigger(triggerId: string): Promise<void> {
    const response = await this.page.request.post(
      this.getApiUrl(API_ENDPOINTS.SIGNALS.DELETE), {
      params: {
        sid: triggerId,
        namespace: this.env.nsInfo
      }
    }
    );

    if (response.status() !== 200) {
      throw new Error('Failed to delete trigger');
    }
    logger.info(`✅ Successfully deleted trigger with ID: ${triggerId}`);
  }

  async getExperiences(): Promise<any> {
    try {
      logger.info(`Fetching experiences for namespace: ${this.env.nsInfo}`);
      const response = await this.page.request.post(
        this.getApiUrl(API_ENDPOINTS.EXPERIENCE.ALL), {
        params: {
          type: 'experience',
          namespace: this.env.nsInfo
        },
        data: {
          "Experience Type": ["Triggered"],
          "Experience Status": ["Active", "Inactive", "Draft"]
        }
      }
      );

      const responseText = await response.text();

      if (response.status() !== 200) {
        throw new Error(`Failed to fetch experiences: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      logger.info(`✅ Successfully fetched ${data.length} experiences`);
      return data;
    } catch (error) {
      logger.error('Error fetching experiences:', error);
      throw error;
    }
  }

  async deleteExperience(experienceId: string): Promise<void> {
    try {
      const response = await this.page.request.post(
        this.getApiUrl(API_ENDPOINTS.EXPERIENCE.DELETE), {
        params: {
          id: experienceId,
          type: 'campaign',
          namespace: this.env.nsInfo
        }
      }
      );

      if (response.status() !== 200) {
        const responseText = await response.text();
        throw new Error(`Failed to delete experience: ${responseText}`);
      }
      logger.info(`✅ Successfully deleted experience with ID: ${experienceId}`);
    } catch (error) {
      logger.error('Error deleting experience:', error);
      throw error;
    }
  }

  async getAudiences(): Promise<any> {
    try {
      logger.info(`Fetching audiences for namespace: ${this.env.nsInfo}`);
      const response = await this.page.request.post(
        this.getApiUrl(API_ENDPOINTS.SEGMENT.ALL), {
        params: {
          type: 'segment',
          namespace: this.env.nsInfo
        },
        data: {
          "Targeting Logic": ["InSession"]
        }
      }
      );

      const responseText = await response.text();

      if (response.status() !== 200) {
        throw new Error(`Failed to fetch audiences: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      logger.info(`✅ Successfully fetched ${data.length} audiences`);
      return data;
    } catch (error) {
      logger.error('Error fetching audiences:', error);
      throw error;
    }
  }

  async deleteAudience(audienceId: string): Promise<void> {
    try {
      const response = await this.page.request.post(
        this.getApiUrl(API_ENDPOINTS.SEGMENT.DELETE), {
        params: {
          id: audienceId,
          type: 'segment',
          namespace: this.env.nsInfo
        }
      }
      );

      if (response.status() !== 200) {
        const responseText = await response.text();
        throw new Error(`Failed to delete audience: ${responseText}`);
      }
      logger.info(`✅ Successfully deleted audience with ID: ${audienceId}`);
    } catch (error) {
      logger.error('Error deleting audience:', error);
      throw error;
    }
  }

  async sessionEnd(z1SessionTrackingId: string, profileId: string): Promise<void> {
    try {
      logger.info(`Ending current session: ${this.env.nsInfo}`);
      const response = await this.page.request.post(
        this.getApiUrl(API_ENDPOINTS.SESSION.END), {
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.env.apiKey
        },
        params: {
          namespace: this.env.nsInfo
        },
        data: {
          z1SessionTrackingId: z1SessionTrackingId,
          profileId: profileId
        }
      }
      );

      if (response.status() !== 200) {
        const responseText = await response.text();
        throw new Error(`Failed to end session: ${responseText}`);
      }
      logger.info('✅ Successfully ended session');
    } catch (error) {
      logger.error('Error ending session:', error);
      throw error;
    }
  }
} 