/**
 * Test Data Factory
 * Provides methods to generate test data for different entities in the application
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Types for our data models
export interface UserData {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export interface AudienceData {
  name: string;
  description: string;
  rules: AudienceRule[];
  isActive: boolean;
}

export interface AudienceRule {
  field: string;
  operator: string;
  value: string | string[];
}

export interface ExperienceData {
  name: string;
  description: string;
  type: string;
  audience: string;
  channel: string;
  content: any;
}

/**
 * Generate a random string with specified length
 * @param length Length of the random string
 * @returns Random string
 */
function randomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Test Data Factory class
 */
export class TestDataFactory {
  /**
   * Generate a random user
   * @param overrides Optional fields to override
   * @returns User data object
   */
  static createUser(overrides: Partial<UserData> = {}): UserData {
    const timestamp = Date.now();
    return {
      username: `testuser_${timestamp}`,
      password: `Test@${randomString(8)}`,
      firstName: `FirstName_${timestamp}`,
      lastName: `LastName_${timestamp}`,
      email: `testuser_${timestamp}@example.com`,
      role: 'user',
      ...overrides
    };
  }

  /**
   * Generate a random audience
   * @param overrides Optional fields to override
   * @returns Audience data object
   */
  static createAudience(overrides: Partial<AudienceData> = {}): AudienceData {
    const timestamp = Date.now();
    return {
      name: `Test Audience ${timestamp}`,
      description: `Automatically generated test audience ${timestamp}`,
      rules: [
        {
          field: 'z1_pdp_top_category_vector',
          operator: 'intersects',
          value: 'books~shoes'
        }
      ],
      isActive: true,
      ...overrides
    };
  }

  /**
   * Generate a random experience
   * @param overrides Optional fields to override
   * @returns Experience data object
   */
  static createExperience(overrides: Partial<ExperienceData> = {}): ExperienceData {
    const timestamp = Date.now();
    return {
      name: `Test Experience ${timestamp}`,
      description: `Automatically generated test experience ${timestamp}`,
      type: 'banner',
      audience: 'all_users',
      channel: 'web',
      content: {
        title: `Test Title ${timestamp}`,
        body: `Test Body ${timestamp}`,
        cta: 'Click Here'
      },
      ...overrides
    };
  }

  /**
   * Save generated test data to JSON file
   * @param data Data to save
   * @param filename Filename to save to
   */
  static saveTestData(data: any, filename: string): void {
    const dataPath = path.join(__dirname, filename);
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  }

  /**
   * Load test data from JSON file
   * @param filename Filename to load from
   * @returns Loaded data
   */
  static loadTestData<T>(filename: string): T {
    const dataPath = path.join(__dirname, filename);
    if (!fs.existsSync(dataPath)) {
      throw new Error(`Test data file not found: ${dataPath}`);
    }
    return JSON.parse(fs.readFileSync(dataPath, 'utf8')) as T;
  }
} 