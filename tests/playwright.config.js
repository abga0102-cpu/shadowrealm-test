const { defineConfig, devices } = require('@playwright/test');
const path = require('node:path');

// Python is named python on the existing Windows setup. Explicit cwd keeps
// the server root consistent for npm scripts, direct CLI and historical/visual suites.
const python = process.platform === 'win32' ? 'python' : 'python3';
const edge = process.env.SHADOWREACH_CHROMIUM_CHANNEL;
if (edge !== undefined && edge !== '' && edge !== 'msedge') {
  throw new Error('SHADOWREACH_CHROMIUM_CHANNEL must be msedge or unset');
}
// Edge is a local opt-in diagnostic, never a substitute for the CI browser gate.
const localEdge = !process.env.CI && edge === 'msedge';

module.exports = defineConfig({
  testDir: __dirname,
  // The core suite historically uses the phase* prefix. Keep that stable, but
  // explicitly include the still-current post-V316 regression files that were
  // added under feature-oriented names so they are not silently skipped.
  // Node-only phase*.spec.js contracts are executed by source-contract-ratchet.
  testMatch: require('./spec-kind').classify(require('node:path').join(__dirname, '..')).browser.map(name => '**/' + name),
  fullyParallel: false,
  timeout: 45000,
  expect: { timeout: 7000 },
  reporter: process.env.CI ? [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:8080',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: `${python} -m http.server 8080 --bind 127.0.0.1 --directory .`,
    cwd: path.resolve(__dirname, '..'),
    url: 'http://127.0.0.1:8080/index.html',
    reuseExistingServer: !process.env.CI,
    timeout: 15000
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], ...(localEdge ? { channel: 'msedge' } : {}) } },
    // WebKit tracing materially increases protocol/snapshot pressure during the
    // deep Accomplishments modal stress checks and has produced nondeterministic
    // WK target crashes on otherwise identical revisions. Keep the full iPhone
    // suite and real touch input, but leave trace capture to Chromium diagnostics.
    { name: 'webkit-iphone', use: { ...devices['iPhone 13'], trace: 'off' } }
  ]
});
