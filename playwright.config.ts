import { defineConfig } from '@playwright/test'

const externalBaseUrl = process.env.BASE_URL
const localBaseUrl = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: externalBaseUrl || localBaseUrl,
  },
  webServer: externalBaseUrl
    ? undefined
    : {
        command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
        url: localBaseUrl,
        reuseExistingServer: !process.env.CI,
        env: { VITE_API_URL: 'http://127.0.0.1:9999' },
      },
})
