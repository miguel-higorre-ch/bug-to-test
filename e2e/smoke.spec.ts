import { expect, test } from '@playwright/test'

const apiResult = {
  title: 'Save button does not respond on mobile',
  severity: 'Medium',
  environment: { browser: 'Chromium', url: 'http://localhost', os: 'Windows' },
  steps: ['Open the profile form', 'Leave the required field empty', 'Tap Save'],
  expected: 'A validation message appears next to the field',
  actual: 'Nothing happens when Save is tapped',
  missing_info: ['Mobile OS version'],
  playwright_test: `test('shows validation on mobile', async ({ page }) => {
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})`,
  quality_gate: {
    passed: 4,
    total: 4,
    checks: [
      { name: 'Includes at least one expect()', ok: true },
      { name: 'Does not use waitForTimeout', ok: true },
      { name: 'Does not use Math.random or Date.now', ok: true },
      { name: 'Uses semantic selectors', ok: true },
      { name: 'Async actions use await (warning)', ok: true },
    ],
  },
}

async function mockGenerate(page: import('@playwright/test').Page) {
  await page.route('**/generate', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(apiResult),
  }))
}

test('loads the landing page and the generator', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'From bug report to executable test.' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Test type' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Web UI testing/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Generate executable test' })).toBeVisible()
})

test('loads an example into the form without generating a test', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: /Shopping cart total/ }).click()

  await expect(page.getByRole('textbox', { name: 'Describe the bug' }))
    .toHaveValue(/cart total is not recalculated/)
  await expect(page.locator('#result-title')).toHaveCount(0)
})

test('preserves the selected test type when switching input methods', async ({ page }) => {
  await page.goto('/')

  const apiMode = page.getByRole('button', { name: /API testing/ })
  await apiMode.click()
  await expect(apiMode).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Ticket or bug report' }).click()
  await expect(page.getByRole('textbox', { name: 'Paste the ticket or bug report' })).toBeVisible()
  await expect(apiMode).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Bug description' }).click()
  await expect(apiMode).toHaveAttribute('aria-pressed', 'true')
})

test('shows validation for an empty description', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Generate executable test' }).click()

  await expect(page.getByRole('alert')).toHaveText('Describe the bug before generating.')
  await expect(page.getByRole('textbox', { name: 'Describe the bug' })).toBeFocused()
})

test('blocks requests that exceed the 4000-character limit', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Additional context/ }).click()
  await page.getByLabel('Application URL').fill('https://example.test')
  await page.getByRole('textbox', { name: 'Describe the bug' }).fill('a'.repeat(3950))

  await expect(page.getByText(/Request length:/)).toContainText('/ 4,000')

  await page.getByRole('button', { name: 'Generate executable test' }).click()

  await expect(page.getByRole('alert')).toContainText('Shorten it to 4,000 or fewer.')
})

test('shows loading and the structured result', async ({ page }) => {
  let releaseResponse: (() => void) | undefined
  const responseReleased = new Promise<void>((resolve) => {
    releaseResponse = resolve
  })

  await page.route('**/generate', async (route) => {
    await responseReleased
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(apiResult),
    })
  })

  await page.goto('/')
  await page.getByRole('button', { name: /Shopping cart total/ }).click()
  await page.getByRole('button', { name: 'Generate executable test' }).click()

  await expect(page.getByRole('status')).toContainText('Generating report and test')
  releaseResponse?.()

  await expect(page.getByRole('heading', { name: apiResult.title })).toBeVisible()
  await expect(page.getByText('Needs configuration').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Bug analysis' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Expected vs actual behavior' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Reproduction steps' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Test scenario' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Generated automation script' })).toBeVisible()
  await expect(page.getByText('repro-ui.spec.ts')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Quality Gate' })).toBeVisible()
  await expect(page.getByText('4 of 4 blocking checks passed')).toBeVisible()
  await expect(page.getByText('Mobile OS version', { exact: true })).toBeVisible()
})

test('opens additional context from a missing-information prompt', async ({ page }) => {
  await mockGenerate(page)

  await page.goto('/')
  await page.getByRole('button', { name: /Shopping cart total/ }).click()
  await page.getByRole('button', { name: 'Generate executable test' }).click()
  await expect(page.getByRole('heading', { name: apiResult.title })).toBeVisible()

  await page.getByRole('button', { name: 'Add details and regenerate' }).click()

  await expect(page.getByLabel('Application URL')).toBeVisible()
  await expect(page.getByLabel('Application URL')).toBeFocused()
})

test('copies and downloads the generated artifacts', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await mockGenerate(page)

  await page.goto('/')
  await page.getByRole('button', { name: /Shopping cart total/ }).click()
  await page.getByRole('button', { name: 'Generate executable test' }).click()
  await expect(page.getByRole('heading', { name: apiResult.title })).toBeVisible()

  await page.getByRole('button', { name: 'Copy', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Playwright script copied to clipboard.')
  const clipboard = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipboard).toContain("test('shows validation on mobile'")

  const scriptDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download', exact: true }).click()
  expect((await scriptDownload).suggestedFilename()).toBe('repro-ui.spec.ts')

  const zipDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download .zip' }).click()
  expect((await zipDownload).suggestedFilename()).toBe('bug-to-test.zip')
})

test('shows a recoverable network error', async ({ page }) => {
  await page.route('**/generate', (route) => route.abort())

  await page.goto('/')
  await page.getByRole('button', { name: /Shopping cart total/ }).click()
  await page.getByRole('button', { name: 'Generate executable test' }).click()

  await expect(page.getByRole('alert'))
    .toHaveText('Could not reach the generation service. Check your connection and try again.')
  await expect(page.getByRole('heading', { name: 'From bug report to executable test.' })).toBeVisible()
})

test('validates an invalid application URL', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Additional context/ }).click()
  await page.getByRole('textbox', { name: 'Describe the bug' }).fill('The total is wrong.')
  await page.getByLabel('Application URL').fill('not-a-url')

  await page.getByRole('button', { name: 'Generate executable test' }).click()

  await expect(page.getByRole('alert')).toContainText('Enter a valid URL starting with http:// or https://.')
  await expect(page.getByLabel('Application URL')).toHaveAttribute('aria-invalid', 'true')
})

test('sends ticket text and optional context in the existing input field', async ({ page }) => {
  let requestBody: { input?: string; mode?: string } | null = null
  await page.route('**/generate', async (route) => {
    requestBody = route.request().postDataJSON()
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(apiResult),
    })
  })

  await page.goto('/')
  await page.getByRole('button', { name: /API testing/ }).click()
  await page.getByRole('button', { name: 'Ticket or bug report' }).click()
  await page.getByRole('textbox', { name: 'Paste the ticket or bug report' })
    .fill('GET /users returns 500. Expected 200 with a list of users.')
  await page.getByRole('button', { name: /Additional context/ }).click()
  await page.getByLabel('Application URL').fill('https://api.example.test')
  await page.getByLabel('Environment').fill('Staging')

  await page.getByRole('button', { name: 'Generate executable test' }).click()
  await expect(page.getByRole('heading', { name: apiResult.title })).toBeVisible()

  expect(requestBody).not.toBeNull()
  expect(requestBody?.mode).toBe('api')
  expect(requestBody?.input).toContain('Source: pasted ticket or bug report')
  expect(requestBody?.input).toContain('GET /users returns 500')
  expect(requestBody?.input).toContain('Application URL: https://api.example.test')
  expect(requestBody?.input).toContain('Environment: Staging')
})
