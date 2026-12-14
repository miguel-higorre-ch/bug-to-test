import { describe, expect, it } from 'vitest'
import { lint } from './lint.mjs'

const cleanTest = `test('saves profile', async ({ page }) => {
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toBeVisible()
})`

describe('lint quality gate', () => {
  it('passes when expect() is present', () => {
    expect(lint(cleanTest).checks[0].ok).toBe(true)
  })

  it('fails when expect() is missing', () => {
    expect(lint("await page.getByRole('button').click()").checks[0].ok).toBe(false)
  })

  it('passes when waitForTimeout is absent', () => {
    expect(lint(cleanTest).checks[1].ok).toBe(true)
  })

  it('fails when waitForTimeout is used', () => {
    expect(lint('await page.waitForTimeout(1000)').checks[1].ok).toBe(false)
  })

  it('passes when Math.random and Date.now are absent', () => {
    expect(lint(cleanTest).checks[2].ok).toBe(true)
  })

  it.each(['Math.random()', 'Date.now()'])('fails when %s is used', (expression) => {
    expect(lint(expression).checks[2].ok).toBe(false)
  })

  it('passes with semantic locators', () => {
    expect(lint(cleanTest).checks[3].ok).toBe(true)
  })

  it.each([
    "page.locator('//button[@id=save]')",
    "page.locator('.save-button')",
  ])('fails with a fragile selector: %s', (selector) => {
    expect(lint(selector).checks[3].ok).toBe(false)
  })

  it('reports un-awaited actions as an unscored warning', () => {
    const result = lint("page.getByRole('button').click(); expect(true).toBe(true)")

    expect(result.checks[4].ok).toBe(false)
    expect(result.passed).toBe(4)
    expect(result.total).toBe(4)
  })

  it('passes the await warning check when actions use await', () => {
    expect(lint(cleanTest).checks[4].ok).toBe(true)
  })

  it('returns 4/4 for clean code', () => {
    expect(lint(cleanTest)).toMatchObject({ passed: 4, total: 4 })
  })
})
