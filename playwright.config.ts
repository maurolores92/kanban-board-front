import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

/** Prueba el build de producción. La API es ficticia: `e2e/helpers.ts` intercepta sus pedidos. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Con más procesos, los navegadores compiten por la CPU y aparecen esperas falsas.
  workers: 2,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-AR',
    trace: 'retain-on-failure',
    // En local usa el Chrome instalado; en CI, el Chromium que descarga Playwright.
    channel: process.env.CI ? undefined : 'chrome'
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' } }
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: { NEXT_PUBLIC_API_URL: 'http://api.test/api' }
  }
})
