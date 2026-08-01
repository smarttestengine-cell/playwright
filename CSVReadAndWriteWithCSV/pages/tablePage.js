const BasePage = require('./basePage');

class TablePage extends BasePage {
  constructor(page) {
    super(page);
    // Try multiple table selectors
    this.rows = page.locator('table tbody tr, table tr, [role="table"] [role="row"], .data-table tr');
    this.childRow = page.locator("//tr[@class='child-0  ']");
  }

  async load(url) {
    try {
      await this.navigate(url);
      
      // Dynamic wait for table with multiple selector strategies
      const selectors = [
        'table',
        '[role="table"]',
        '.data-table',
        '[class*="table"]'
      ];
      
      let tableFound = false;
      for (const selector of selectors) {
        try {
          await this.page.waitForSelector(selector, { 
            state: 'visible', 
            timeout: 5000 
          });
          console.log(`✓ Table found with selector: ${selector}`);
          tableFound = true;
          break;
        } catch (e) {
          console.log(`Table not found with selector: ${selector}`);
        }
      }
      
      if (!tableFound) {
        console.log('⚠ No table found with standard selectors, attempting to scrape anyway');
        await this.page.screenshot({ path: 'page-debug.png', fullPage: true });
      }
      
      // Wait for dynamic content to stabilize
      await this.page.waitForTimeout(2000);
      
    } catch (error) {
      console.error(`Failed to load table page: ${error.message}`);
      await this.page.screenshot({ path: 'error-screenshot.png', fullPage: true });
      throw error;
    }
  }

  async getTableData() {
    try {
      // Dynamic wait for rows to be present
      await this.page.waitForFunction(
        () => document.querySelectorAll('table tbody tr, table tr').length > 0,
        { timeout: 10000 }
      ).catch(() => console.log('Rows not found with standard wait, attempting anyway'));
      
      const count = await this.rows.count();
      console.log(`Found ${count} rows`);
      
      if (count === 0) {
        console.warn('⚠ No table rows found');
        return [];
      }
      
      const data = [];

      for (let i = 0; i < count; i++) {
        try {
          const row = this.rows.nth(i);
          
          // Wait for row to be visible
          await row.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
          
          const cells = row.locator('td');
          const cellCount = await cells.count();
          
          if (cellCount >= 4) {
            // Extract text with error handling for each cell
            const cellData = {
              low: '-',
              high: '-',
              last: '-',
              weightAvg: '-'
            };
            
            try {
              cellData.low = (await cells.nth(0).innerText({ timeout: 3000 })).trim() || '-';
            } catch (e) { console.log(`Error reading low cell at row ${i}`); }
            
            try {
              cellData.high = (await cells.nth(1).innerText({ timeout: 3000 })).trim() || '-';
            } catch (e) { console.log(`Error reading high cell at row ${i}`); }
            
            try {
              cellData.last = (await cells.nth(2).innerText({ timeout: 3000 })).trim() || '-';
            } catch (e) { console.log(`Error reading last cell at row ${i}`); }
            
            try {
              cellData.weightAvg = (await cells.nth(3).innerText({ timeout: 3000 })).trim() || '-';
            } catch (e) { console.log(`Error reading weightAvg cell at row ${i}`); }
            
            data.push(cellData);
          } else {
            console.log(`Row ${i} has insufficient cells (${cellCount}), skipping`);
          }
        } catch (error) {
          console.error(`Error processing row ${i}: ${error.message}`);
          continue; // Skip this row and continue with next
        }
      }

      console.log(`✓ Successfully extracted ${data.length} data rows`);
      return data;
      
    } catch (error) {
      console.error(`Failed to extract table data: ${error.message}`);
      await this.page.screenshot({ path: 'data-extraction-error.png', fullPage: true });
      throw error;
    }
  }
}

module.exports = TablePage;