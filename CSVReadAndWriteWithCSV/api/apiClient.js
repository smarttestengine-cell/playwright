const { request } = require('@playwright/test');

class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async get(endpoint) {
    const ctx = await request.newContext({ baseURL: this.baseURL });
    return await ctx.get(endpoint);
  }
}

module.exports = APIClient;