const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 20000,
  expect: {
    timeout: 5000
  },
  use: {
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'webkit',
      use: { ...devices['iPhone 13'] }
    },
    {
      name: 'chromium',
      use: { ...devices['Pixel 5'] }
    }
  ]
});
