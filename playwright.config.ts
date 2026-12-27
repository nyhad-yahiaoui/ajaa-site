import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
const local = '/opt/pw-browsers/chromium';
export default defineConfig({
  testDir: 'tests', timeout: 30_000, workers: 3, fullyParallel: true, reporter: 'list',
  use: { baseURL: 'http://localhost:4321', launchOptions: { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'], ...(existsSync(local) ? { executablePath: local } : {}) } },
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4321', reuseExistingServer: true, timeout: 120_000 },
});
