/**
 * Test data for project creation - imported from JSON
 */
import { readTestData } from './JsonReader';

// Load project data synchronously
const projectsJson = readTestData('projects.json');
const projectTestDataObj = projectsJson.projectTestData;

// Keep function for compatibility
function getProjectTestData() {
  return projectTestDataObj;
}

// Re-export the data for compatibility
export { getProjectTestData as projectTestData };

/**
 * Generate project name with timestamp
 */
export function generateProjectName(prefix: string = getProjectTestData().validProject.namePrefix): string {
  const timestamp = Date.now().toString();
  return `${prefix}_${timestamp}`;
}

/**
 * Generate site name based on project name
 */
export function generateSiteName(prefix: string = getProjectTestData().validSite.namePrefix): string {
  return `${prefix}${Date.now()}`;
}
