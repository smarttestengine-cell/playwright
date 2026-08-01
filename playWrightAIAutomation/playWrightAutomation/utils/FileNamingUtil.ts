/** Copyright © 2026 OpenText Corporation. All rights reserved. */

import * as fs from 'fs';
import * as path from 'path';

/**
 * FileNamingUtil - Utility for generating unique, governance-compliant file names
 * Ensures collision detection and proper naming conventions across the WCMS framework
 */
export class FileNamingUtil {

  /**
   * Generate unique spec file name with collision detection
   * @param baseName - Base description (e.g., 'login functionality')
   * @returns Unique filename (e.g., 'wcms_login_functionality.spec.ts' or 'wcms_login_functionality_1234.spec.ts')
   */
  static generateUniqueSpecFileName(baseName: string): string {
    const sanitizedBase = this.sanitizeForSpecNaming(baseName);
    const baseFileName = `wcms_${sanitizedBase}.spec.ts`;
    
    // Check if base name is unique
    if (!this.fileExists('tests', baseFileName)) {
      return baseFileName;
    }
    
    // Generate with random suffix
    for (let attempts = 0; attempts < 10; attempts++) {
      const randomSuffix = this.generateRandomNumber();
      const candidateFileName = `wcms_${sanitizedBase}_${randomSuffix}.spec.ts`;
      
      if (!this.fileExists('tests', candidateFileName)) {
        return candidateFileName;
      }
    }
    
    // Fallback to timestamp if all random attempts fail
    const timestamp = new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
    const fallbackFileName = `wcms_${sanitizedBase}_${timestamp}.spec.ts`;
    console.warn(`FileNamingUtil: Using timestamp fallback for ${baseName}: ${fallbackFileName}`);
    return fallbackFileName;
  }

  /**
   * Generate unique page object file name with collision detection
   * @param baseName - Base description (e.g., 'dashboard')
   * @returns Unique filename (e.g., 'DashboardPage.ts' or 'DashboardPage_1234.ts')
   */
  static generateUniquePageObjectFileName(baseName: string): string {
    const sanitizedBase = this.sanitizeForPageObjectNaming(baseName);
    const baseFileName = `${sanitizedBase}Page.ts`;
    
    // Check if base name is unique
    if (!this.fileExists('pageobjects', baseFileName)) {
      return baseFileName;
    }
    
    // Generate with random suffix
    for (let attempts = 0; attempts < 10; attempts++) {
      const randomSuffix = this.generateRandomNumber();
      const candidateFileName = `${sanitizedBase}Page_${randomSuffix}.ts`;
      
      if (!this.fileExists('pageobjects', candidateFileName)) {
        return candidateFileName;
      }
    }
    
    // Fallback to timestamp if all random attempts fail
    const timestamp = new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
    const fallbackFileName = `${sanitizedBase}Page_${timestamp}.ts`;
    console.warn(`FileNamingUtil: Using timestamp fallback for ${baseName}: ${fallbackFileName}`);
    return fallbackFileName;
  }

  /**
   * Generate unique test data file name with collision detection
   * @param baseName - Base description (e.g., 'user settings')
   * @returns Unique filename (e.g., 'userSettings.data.ts' or 'userSettings_1234.data.ts')
   */
  static generateUniqueTestDataFileName(baseName: string): string {
    const sanitizedBase = this.sanitizeForTestDataNaming(baseName);
    const baseFileName = `${sanitizedBase}.data.ts`;
    
    // Check if base name is unique
    if (!this.fileExists('testdata', baseFileName)) {
      return baseFileName;
    }
    
    // Generate with random suffix
    for (let attempts = 0; attempts < 10; attempts++) {
      const randomSuffix = this.generateRandomNumber();
      const candidateFileName = `${sanitizedBase}_${randomSuffix}.data.ts`;
      
      if (!this.fileExists('testdata', candidateFileName)) {
        return candidateFileName;
      }
    }
    
    // Fallback to timestamp if all random attempts fail
    const timestamp = new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
    const fallbackFileName = `${sanitizedBase}_${timestamp}.data.ts`;
    console.warn(`FileNamingUtil: Using timestamp fallback for ${baseName}: ${fallbackFileName}`);
    return fallbackFileName;
  }

  /**
   * Validate file name against governance rules
   * @param fileName - File name to validate
   * @param fileType - Type of file ('spec', 'pageobject', 'testdata')
   */
  static validateFileName(fileName: string, fileType: 'spec' | 'pageobject' | 'testdata'): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    switch (fileType) {
      case 'spec':
        if (!fileName.startsWith('wcms_')) {
          errors.push('Spec files must start with wcms_ prefix');
        }
        if (!fileName.endsWith('.spec.ts')) {
          errors.push('Spec files must have .spec.ts extension');
        }
        if (fileName !== fileName.toLowerCase()) {
          errors.push('Spec files must be lowercase');
        }
        if (fileName.includes('-') || fileName.includes(' ')) {
          errors.push('Spec files must use underscores, not hyphens or spaces');
        }
        break;
        
      case 'pageobject':
        if (!fileName.endsWith('Page.ts')) {
          errors.push('Page object files must end with Page.ts');
        }
        if (fileName.charAt(0) !== fileName.charAt(0).toUpperCase()) {
          errors.push('Page object files must start with uppercase letter (PascalCase)');
        }
        break;
        
      case 'testdata':
        if (!fileName.endsWith('.data.ts')) {
          errors.push('Test data files must have .data.ts extension');
        }
        if (fileName.charAt(0) !== fileName.charAt(0).toLowerCase()) {
          errors.push('Test data files must start with lowercase letter (camelCase)');
        }
        break;
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Check if file exists in the specified directory (recursively)
   */
  private static fileExists(baseDir: string, fileName: string): boolean {
    const fullDir = path.join(process.cwd(), baseDir);
    if (!fs.existsSync(fullDir)) {
      return false;
    }
    
    // Check recursively in subdirectories
    return this.findFileRecursively(fullDir, fileName);
  }

  /**
   * Recursively search for file in directory tree
   */
  private static findFileRecursively(dir: string, fileName: string): boolean {
    try {
      const files = fs.readdirSync(dir);
      
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          if (this.findFileRecursively(fullPath, fileName)) {
            return true;
          }
        } else if (file === fileName) {
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error(`Error searching directory ${dir}:`, error);
      return false;
    }
  }

  /**
   * Generate 4-digit random number (1000-9999)
   */
  private static generateRandomNumber(): number {
    return Math.floor(Math.random() * 9000) + 1000;
  }

  /**
   * Sanitize base name for spec file naming (lowercase, underscores)
   */
  private static sanitizeForSpecNaming(baseName: string): string {
    return baseName
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters except spaces
      .trim()
      .replace(/\s+/g, '_'); // Replace spaces with underscores
  }

  /**
   * Sanitize base name for page object naming (PascalCase)
   */
  private static sanitizeForPageObjectNaming(baseName: string): string {
    return baseName
      .replace(/[^a-zA-Z0-9\s]/g, '') // Remove special characters except spaces
      .trim()
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }

  /**
   * Sanitize base name for test data naming (camelCase)
   */
  private static sanitizeForTestDataNaming(baseName: string): string {
    const words = baseName
      .replace(/[^a-zA-Z0-9\s]/g, '') // Remove special characters except spaces
      .trim()
      .split(/\s+/);
    
    if (words.length === 0) return 'testData';
    
    // First word lowercase, subsequent words PascalCase
    return words[0].toLowerCase() + words.slice(1)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }
}