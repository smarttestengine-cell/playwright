class LocatorHealer {
  constructor(page) {
    this.page = page;
  }

  async findElement({ primary, fallbacks = [] }) {
    try {
      await primary.waitFor({ timeout: 3000 });
      return primary;
    } catch (e) {
      console.warn('Primary failed. Trying fallbacks...');

      for (const fb of fallbacks) {
        try {
          await fb.waitFor({ timeout: 2000 });
          console.log('Healed using fallback');
          return fb;
        } catch (_) {}
      }

      throw new Error('All locator strategies failed');
    }
  }
}

module.exports = LocatorHealer;