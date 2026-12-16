import { defineConfig, devices } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'
const CI_RETRIES = 2
const isCi = Boolean(process.env.CI)

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? CI_RETRIES : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --strictPort',
    cwd: '../frontend',
    url: BASE_URL,
    reuseExistingServer: !isCi,
  },
})
