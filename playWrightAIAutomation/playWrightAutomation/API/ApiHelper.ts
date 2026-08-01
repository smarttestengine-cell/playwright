import { APIRequestContext } from '@playwright/test';
import { projectTestData } from '../utils/projects';
import { readTestConfig } from '../utils/JsonReader';

const { testConfig } = readTestConfig();

interface AuthData {
  cookies: string;
  userAgent: string;
  acceptLanguage: string;
  csrfToken: string;
}

export class ApiHelper {
  private apiContext: APIRequestContext;
  private cookies: string;
  private userAgent: string;
  private acceptLanguage: string;
  private csrfToken: string;

  

  constructor(apiContext: APIRequestContext, { cookies, userAgent, acceptLanguage, csrfToken }: AuthData) {
    this.apiContext = apiContext;
    this.cookies = cookies;
    this.userAgent = userAgent;
    this.acceptLanguage = acceptLanguage;
    this.csrfToken = csrfToken;
  }



  /**
   * Get common headers for API requests
   */
  private getCommonHeaders(): Record<string, string> {
    return {
      'Cookie': this.cookies,
      'User-Agent': this.userAgent,
      'Accept-Language': this.acceptLanguage,
      'X-Forwarded-For': '127.0.0.1',
      'X-CSRF-Token': this.csrfToken || '',
      'Accept': 'application/json'
    };
  }

  /**
   * Create a project via API
   */
  async createProject(projectName: string) {
    console.log('Creating project via API...');
    console.log('Project name:', projectName);

    const response = await this.apiContext.put(testConfig.api.projectEndpoint, {
      headers: this.getCommonHeaders(),
      data: {
        group: "iwEveryone",
        store: "default",
        name: projectName
      }
    });

    console.log('API Response Status:', response.status());
    console.log('API Response Status Text:', response.statusText());
    const responseBody = await response.text();
    console.log('API Response Body:', responseBody);

    if (!response.ok()) {
      throw new Error(`Project creation failed: ${response.statusText()}`);
    }

    const projectData = JSON.parse(responseBody);
    console.log('Project created:', projectData.name || projectName);
    console.log('Project group: iwEveryone, store: default');
    return projectData;
  }

  /**
   * Create a site via API
   */
  async createSite(projectName: string, siteName: string) {
    console.log('Creating site via API...');
    console.log('Site name:', siteName);

    const response = await this.apiContext.post(
      `/wcm-service/service/projects/${projectName}/sites/newSite`,
      {
        headers: this.getCommonHeaders(),
        data: {
          description: testConfig.site.description,
          startPage: "",
          errorPage: "",
          analyticsUrl: "",
          applicationType: "java",
          name: siteName,
          directory: siteName,
          pageTypeId: testConfig.site.pageTypeId,
          layoutId: testConfig.site.layoutId,
          domain: `https://www.${siteName.toLowerCase()}.com`,
          server: "",
          timeStamp: Date.now()
        }
      }
    );

    console.log('Site API Response Status:', response.status());
    console.log('Site API Response Status Text:', response.statusText());
    const responseBody = await response.text();
    console.log('Site API Response Body:', responseBody);

    // Site creation is optional - continue even if it fails
    if (response.ok()) {
      const siteData = JSON.parse(responseBody);
      console.log('Site created successfully:', siteName);
      return siteData;
    } else {
      console.log('Site creation skipped or failed - continuing with test');
      return null;
    }
  }

  /**
   * Verify site creation by fetching site details
   */
  async verifySiteCreation(projectName: string, siteName: string) {
    console.log('Verifying site creation...');
    
    const response = await this.apiContext.get(
      `/wcm-service/service/projects/${projectName}/sites/${siteName}`,
      {
        headers: this.getCommonHeaders()
      }
    );

    console.log('Site Verification Response Status:', response.status());
    
    if (response.ok()) {
      const siteDetails = await response.json();
      console.log('✓ Site verified in backend:', siteDetails.name || siteName);
      return siteDetails;
    } else {
      console.log('⚠ Site verification failed - site may not exist in backend');
      return null;
    }
  }

  /**
   * Generate dynamic project name with format: TS_Automation_ddmmyyyyhhmmss
   */
  static generateProjectName(prefix: string = projectTestData().validProject.namePrefix): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${prefix}_${day}${month}${year}${hours}${minutes}${seconds}`;
  }

  /**
   * Generate site name based on project name
   */
  static generateSiteName(projectName: string): string {
    return `${projectTestData().validSite.namePrefix}${projectName}`;
  }
}
