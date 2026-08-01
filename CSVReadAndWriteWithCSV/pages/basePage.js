const LocatorHealer = require('../utils/healer');

class BasePage {
  constructor(page) {
    this.page = page;
    this.healer = new LocatorHealer(page);
  }

  async navigate(url) {
    try {
      await this.page.goto(url, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000 
      });
      
      // Dynamic wait for page stabilization
      await this.page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {
        console.log('Network idle timeout - continuing anyway');
      });
      
      // Additional wait for any dynamic content
      await this.page.waitForTimeout(2000);
    } catch (error) {
      console.error(`Navigation failed for ${url}: ${error.message}`);
      throw error;
    }
  }

  async safeClick(options) {
    const locator = await this.healer.findElement(options);
    await locator.click();
  }
  
  // Retry wrapper for flaky operations
  async retry(fn, maxAttempts = 3, delay = 1000) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxAttempts) {
          console.error(`Failed after ${maxAttempts} attempts: ${error.message}`);
          throw error;
        }
        console.log(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await this.page.waitForTimeout(delay);
      }
    }
  }
}

module.exports = BasePage;