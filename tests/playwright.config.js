// Emulated phones: the right engine, screen size and touch, but not a real phone or a real voice.
const { defineConfig, devices } = require('playwright/test');
module.exports = defineConfig({
  testDir: '.',
  testMatch: 'phone.spec.js',
  timeout: 60000,
  workers: 2,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  projects: [
    { name: 'iphone-webkit', use: { ...devices['iPhone 15'] } },
    { name: 'android-chromium', use: { ...devices['Pixel 7'] } },
  ],
});
