const ENV = process.env.TEST_ENV || 'dev';

const config = {
  dev: { baseURL: 'https://example.com' },
  qa: { baseURL: 'https://www.epexspot.com/en/market-results?market_area=GB&auction=&delivery_date=2026-04-02&underlying_year=&modality=Continuous&sub_modality=&technology=&data_mode=table&period=&production_period=&product=30' },
  prod: { baseURL: 'https://prod.example.com' }
};

module.exports = config[ENV];