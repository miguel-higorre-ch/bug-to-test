import { describe, expect, it, vi } from 'vitest'
import { parseModelResponse, parseWithRetry } from './handler.mjs'

const validReport = {
  title: 'El botón Guardar no responde',
  severity: 'Medium',
  environment: { browser: 'No especificado', url: 'No especificado', os: 'No especificado' },
  steps: ['Abrir el formulario', 'Pulsar Guardar'],
  expected: 'Se muestra la validación del campo requerido',
  actual: 'No ocurre ninguna acción',
  missing_info: ['Versión del navegador'],
  playwright_test: "await expect(page.getByRole('alert')).toBeVisible()",
}

const serializedReport = JSON.stringify(validReport)

describe('parseModelResponse', () => {
  it('parses valid JSON', () => {
    expect(parseModelResponse(serializedReport)).toEqual(validReport)
  })

  it('parses JSON inside a json fence', () => {
    expect(parseModelResponse(`\`\`\`json\n${serializedReport}\n\`\`\``)).toEqual(validReport)
  })
})

describe('parseWithRetry', () => {
  it('retries once after malformed JSON and parses the corrected response', async () => {
    const requestCompletion = vi.fn()
      .mockResolvedValueOnce('{broken json')
      .mockResolvedValueOnce(serializedReport)

    await expect(parseWithRetry('El botón no responde', 'ui', requestCompletion))
      .resolves.toEqual(validReport)
    expect(requestCompletion).toHaveBeenCalledTimes(2)
  })

  it('fails after one retry if the model returns malformed JSON twice', async () => {
    const requestCompletion = vi.fn().mockResolvedValue('{broken json')

    await expect(parseWithRetry('El botón no responde', 'ui', requestCompletion))
      .rejects.toThrow(/tras un reintento/)
    expect(requestCompletion).toHaveBeenCalledTimes(2)
  })
})
