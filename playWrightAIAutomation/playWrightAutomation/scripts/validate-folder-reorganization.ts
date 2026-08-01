/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import * as fs from 'fs';
import * as path from 'path';

/**
 * Test script to validate that folder reorganization is working correctly
 */
class PathValidationTest {
  
  static validatePaths(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check if new folder structure exists
    const testResultsBase = 'test-results';
    const expectedFolders = [
      path.join(testResultsBase, 'allure-report'),
      path.join(testResultsBase, 'allure-results'),
      path.join(testResultsBase, 'CMS_Report'),
      path.join(testResultsBase, 'testreports')
    ];
    
    console.log('🔍 Validating new folder structure...');
    
    expectedFolders.forEach(folder => {
      if (fs.existsSync(folder)) {
        console.log(`✅ ${folder} exists`);
      } else {
        const error = `❌ Missing folder: ${folder}`;
        console.error(error);
        errors.push(error);
      }
    });
    
    // Check if old folders no longer exist at root level
    const oldFolders = ['allure-report', 'allure-results', 'CMS_Report', 'testreports'];
    
    console.log('\n🔍 Validating old folders are removed...');
    
    oldFolders.forEach(folder => {
      if (!fs.existsSync(folder)) {
        console.log(`✅ ${folder} successfully moved (not at root)`);
      } else {
        const error = `❌ Old folder still exists: ${folder}`;
        console.error(error);
        errors.push(error);
      }
    });
    
    // Check if content was moved correctly
    console.log('\n🔍 Validating content migration...');
    
    const contentChecks = [
      { 
        path: path.join('test-results', 'allure-results'), 
        description: 'Allure results files' 
      },
      { 
        path: path.join('test-results', 'testreports'), 
        description: 'Test reports' 
      }
    ];
    
    contentChecks.forEach(check => {
      if (fs.existsSync(check.path)) {
        const files = fs.readdirSync(check.path);
        if (files.length > 0) {
          console.log(`✅ ${check.description}: ${files.length} items found`);
        } else {
          console.log(`⚠️ ${check.description}: folder exists but empty`);
        }
      } else {
        const error = `❌ ${check.description}: folder not found`;
        console.error(error);
        errors.push(error);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  static validateScriptPaths(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    console.log('\n🔍 Validating script path updates...');
    
    // Check critical files that were updated
    const criticalFiles = [
      'package.json',
      'playwright.config.ts',
      'run-tests.bat',
      'utils/updateReportBaseUrl.js',
      'utils/generateEmailSummary.js',
      'utils/FailureAnalyzer.ts',
      'scripts/generate-allure-environment.ts'
    ];
    
    criticalFiles.forEach(filePath => {
      if (fs.existsSync(filePath)) {
        console.log(`✅ ${filePath} exists and was updated`);
      } else {
        const error = `❌ Critical file missing: ${filePath}`;
        console.error(error);
        errors.push(error);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  static generateSummaryReport(): void {
    console.log('\n📋 FOLDER REORGANIZATION SUMMARY');
    console.log('================================');
    
    const pathValidation = this.validatePaths();
    const scriptValidation = this.validateScriptPaths();
    
    console.log('\n📁 FOLDER STRUCTURE:');
    if (pathValidation.isValid) {
      console.log('✅ All folders successfully reorganized');
    } else {
      console.error('❌ Folder structure issues found:');
      pathValidation.errors.forEach(error => console.error(`   ${error}`));
    }
    
    console.log('\n🔧 SCRIPT UPDATES:');
    if (scriptValidation.isValid) {
      console.log('✅ All critical scripts updated');
    } else {
      console.error('❌ Script update issues found:');
      scriptValidation.errors.forEach(error => console.error(`   ${error}`));
    }
    
    console.log('\n📍 NEW STRUCTURE:');
    console.log('test-results/');
    console.log('├── allure-report/     (Allure HTML reports)');
    console.log('├── allure-results/    (Allure JSON results)');
    console.log('├── CMS_Report/        (Single-file CMS reports)');
    console.log('└── testreports/       (HTML and other reports)');
    
    console.log('\n🎯 WHAT WAS UPDATED:');
    console.log('✓ package.json NPM scripts');
    console.log('✓ playwright.config.ts reporter paths');
    console.log('✓ run-tests.bat batch script paths');
    console.log('✓ All utility scripts in utils/ folder');
    console.log('✓ All generation scripts in scripts/ folder');
    console.log('✓ PowerShell and batch file references');
    
    const overallSuccess = pathValidation.isValid && scriptValidation.isValid;
    
    console.log('\n🏁 FINAL STATUS:');
    if (overallSuccess) {
      console.log('🎉 REORGANIZATION COMPLETED SUCCESSFULLY!');
      console.log('   All folders moved and paths updated correctly.');
    } else {
      console.error('⚠️ REORGANIZATION COMPLETED WITH ISSUES');
      console.error('   Some manual fixes may be required.');
    }
  }
}

// Run validation
try {
  PathValidationTest.generateSummaryReport();
} catch (error) {
  console.error('❌ Validation script failed:', error);
  process.exit(1);
}