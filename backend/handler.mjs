import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime'
import { lint } from './lint.mjs'

const REGION = 'us-east-1'
const MAX_INPUT_LENGTH = 4000
const GENERIC_ERROR = 'No se pudo generar. Intenta de nuevo.'
const bedrock = new BedrockRuntimeClient({ region: REGION })

const SYSTEM_PROMPT = `Eres un asistente de QA. Responde exclusivamente con un objeto JSON válido, sin Markdown, fences ni texto antes o después. Incluye exactamente estos campos: title, severity, environment (browser, url, os), steps (arreglo), expected, actual, missing_info (arreglo), playwright_test.
No inventes hechos ni datos de entorno. Si falta información, escribe "No especificado" en los campos de entorno y describe el dato faltante en missing_info. severity debe ser Low, Medium, High o Critical.
Genera un test Playwright TypeScript de máximo 40 líneas que falle mientras el bug descrito exista y pase cuando se corrija. Incluye siempre al menos un expect(. Prefiere selectores semánticos getByRole, getByLabel o getByTestId; no uses XPath, selectores CSS frágiles, waitForTimeout, Math.random ni Date.now. Usa await en acciones asíncronas.
El modo UI prueba la interfaz con Playwright. Si el modo es API, usa el fixture request de Playwright dentro de test('...', async ({ request }) => { ... }); no uses page ni crees un cliente request aparte.`

const RETRY_PROMPT = 'La respuesta anterior no era un objeto JSON válido con todos los campos requeridos y tipos correctos. Corrígela y devuelve únicamente el objeto JSON, sin fences ni explicaciones.'

class InvalidModelResponseError extends Error {
  constructor(message) {
    super(message)
    this.name = 'InvalidModelResponseError'
  }
}

function stripCodeFences(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()
}

function validateReport(report) {
  const requiredStrings = ['title', 'severity', 'expected', 'actual', 'playwright_test']
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    throw new Error('La respuesta no es un objeto JSON')
  }

  if (requiredStrings.some((key) => typeof report[key] !== 'string')) {
    throw new Error('Faltan campos de texto requeridos')
  }
  if (!['Low', 'Medium', 'High', 'Critical'].includes(report.severity)) {
    throw new Error('severity no es válida')
  }
  if (!report.environment || typeof report.environment !== 'object'
    || ['browser', 'url', 'os'].some((key) => typeof report.environment[key] !== 'string')) {
    throw new Error('environment no tiene la estructura requerida')
  }
  if (!Array.isArray(report.steps) || !report.steps.every((step) => typeof step === 'string')) {
    throw new Error('steps debe ser un arreglo de texto')
  }
  if (!Array.isArray(report.missing_info)
    || !report.missing_info.every((item) => typeof item === 'string')) {
    throw new Error('missing_info debe ser un arreglo de texto')
  }

  return {
    title: report.title,
    severity: report.severity,
    environment: {
      browser: report.environment.browser,
      url: report.environment.url,
      os: report.environment.os,
    },
    steps: report.steps,
    expected: report.expected,
    actual: report.actual,
    missing_info: report.missing_info,
    playwright_test: report.playwright_test,
  }
}

export function parseModelResponse(text) {
  if (typeof text !== 'string') throw new Error('Bedrock no devolvió texto')
  return validateReport(JSON.parse(stripCodeFences(text)))
}

async function invokeModel({ input, mode, previousResponse, attempt = 0 }) {
  const messages = [{
    role: 'user',
    content: [{ text: `Modo: ${mode}\nDescripción del bug:\n${input}` }],
  }]

  if (attempt > 0) {
    messages.push(
      { role: 'assistant', content: [{ text: previousResponse ?? '' }] },
      { role: 'user', content: [{ text: RETRY_PROMPT }] },
    )
  }

  const response = await bedrock.send(new ConverseCommand({
    modelId: process.env.MODEL_ID,
    system: [{ text: SYSTEM_PROMPT }],
    messages,
    inferenceConfig: { maxTokens: 1800, temperature: 0.2 },
  }))

  return response.output?.message?.content
    ?.filter((block) => typeof block.text === 'string')
    .map((block) => block.text)
    .join('')
}

export async function parseWithRetry(input, mode, requestCompletion = invokeModel) {
  let previousResponse = null
  let parseError

  for (let attempt = 0; attempt < 2; attempt += 1) {
    previousResponse = await requestCompletion({ input, mode, previousResponse, attempt })
    try {
      return parseModelResponse(previousResponse)
    } catch (error) {
      parseError = error
    }
  }

  throw new InvalidModelResponseError(`La respuesta de Bedrock no se pudo parsear tras un reintento: ${parseError.message}`)
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }
}

function parseEventBody(event) {
  if (event?.body && typeof event.body === 'object' && !Array.isArray(event.body)) {
    return event.body
  }

  if (typeof event?.body !== 'string') return null
  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body

  try {
    return JSON.parse(body)
  } catch {
    return null
  }
}

export async function handler(event) {
  const body = parseEventBody(event)
  const input = body?.input
  const mode = body?.mode ?? 'ui'

  if (typeof input !== 'string' || input.trim().length === 0
    || input.length > MAX_INPUT_LENGTH || !['ui', 'api'].includes(mode)) {
    return jsonResponse(400, { error: 'Entrada inválida' })
  }

  try {
    const report = await parseWithRetry(input, mode)
    const qualityGate = lint(report.playwright_test)
    return jsonResponse(200, { ...report, quality_gate: qualityGate })
  } catch (error) {
    console.error('Error generando el reporte con Bedrock:', error)
    return jsonResponse(500, { error: GENERIC_ERROR })
  }
}
