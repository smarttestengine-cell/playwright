const base = require('@playwright/test');
const TablePage = require('../pages/tablePage');

exports.test = base.test.extend({
  tablePage: async ({ page }, use) => {
    await use(new TablePage(page));
  }
});

exports.expect = base.expect;