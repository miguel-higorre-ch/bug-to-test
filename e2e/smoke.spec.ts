import { expect, test } from '@playwright/test'

const apiResult = {
  title: 'Guardar no responde con el campo vacío',
  severity: 'Medium',
  environment: { browser: 'Chromium', url: 'http://localhost', os: 'Windows' },
  steps: ['Abrir el formulario', 'Dejar vacío el campo', 'Pulsar Guardar'],
  expected: 'Se muestra una validación',
  actual: 'No ocurre ninguna acción',
  missing_info: ['Versión del navegador'],
  playwright_test: `test('shows validation', async ({ page }) => {
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})`,
  quality_gate: {
    passed: 4,
    total: 4,
    checks: [
      { name: 'Incluye al menos un expect()', ok: true },
      { name: 'No usa waitForTimeout', ok: true },
      { name: 'No usa Math.random ni Date.now', ok: true },
      { name: 'Usa selectores semánticos', ok: true },
      { name: 'Las acciones asíncronas usan await (aviso)', ok: true },
    ],
  },
}

test('la página carga y muestra el título', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'El bug nace con un test ejecutable.' })).toBeVisible()
})

test('un botón de ejemplo rellena el textarea', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Carrito negativo' }).click()
  await expect(page.getByRole('textbox', { name: 'Describe el bug' }))
    .toHaveValue(/total del carrito pasa a ser negativo/)
})

test('muestra carga, tabs y Quality Gate al terminar la generación', async ({ page }) => {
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
  await page.getByRole('button', { name: 'Carrito negativo' }).click()
  await page.getByRole('button', { name: 'Generar' }).click()
  await expect(page.getByRole('status')).toContainText('Generando reporte y test')
  releaseResponse?.()

  await expect(page.getByRole('tab', { name: 'Reporte' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Test' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Preguntas pendientes' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Quality Gate: 4/4' })).toBeVisible()
})

test('un error de red muestra un mensaje en español y no rompe la página', async ({ page }) => {
  await page.route('**/generate', (route) => route.abort())
  await page.goto('/')
  await page.getByRole('button', { name: 'Carrito negativo' }).click()
  await page.getByRole('button', { name: 'Generar' }).click()

  await expect(page.getByRole('alert'))
    .toHaveText('No se pudo conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.')
  await expect(page.getByRole('heading', { name: 'El bug nace con un test ejecutable.' })).toBeVisible()
})
