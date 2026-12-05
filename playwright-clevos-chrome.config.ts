import { defineConfig } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(__dirname, '../relay-os/web')

export default defineConfig({
  testDir: path.join(__dirname, 'e2e'),
  testMatch: 'clevos-chrome-a11y.spec.ts',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:4177',
    headless: true,
  },
  webServer: {
    command: `python3 -m http.server 4177 --directory "${webRoot}"`,
    url: 'http://127.0.0.1:4177/tests/fixtures/chrome-a11y.html',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
})
