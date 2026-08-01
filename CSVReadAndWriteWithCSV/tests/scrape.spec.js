const { test, expect } = require('../fixtures/baseFixture');
const writeToCSV = require('../utils/csvWriter');
const env = require('../config/env');
const APIClient = require('../api/apiClient');
/*****
 * 1. Visit the website linked in the Glossary below
  2. Scrape the first 4 data columns: Low, High, Last and Weight Avg.
  3. Write these into a CSV file
 */
test('Hybrid UI', async ({ tablePage }) => {

  await test.step('UI Scrape', async () => {
    try {
      console.log(`Loading URL: ${env.baseURL}`);
      await tablePage.load(env.baseURL);
      
      console.log('Extracting table data...');
      const data = await tablePage.getTableData();
      
      console.log(`Extracted ${data.length} rows`);
      expect(data.length).toBeGreaterThan(0, 'Expected to find at least one row of data');
      
      await writeToCSV(data, 'data-output.csv');
      console.log('✓ Test completed successfully');
      
    } catch (error) {
      console.error(`Test failed: ${error.message}`);
      throw error;
    }
  });

  
});