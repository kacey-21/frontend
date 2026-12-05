
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  reporter: 'list',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --mode e2e',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
},
});
