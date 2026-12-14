import type { BugResult, QualityCheck, Readiness, Severity, TestMode } from '../types'

const UNSPECIFIED_VALUES = new Set([
  '',
  'no especificado',
  'not specified',
  'n/a',
  'na',
  'unknown',
  'none',
])

const LEGACY_CHECK_NAMES: Record<string, string> = {
  'Incluye al menos un expect()': 'Includes at least one expect()',
  'No usa waitForTimeout': 'Does not use waitForTimeout',
  'No usa Math.random ni Date.now': 'Does not use Math.random or Date.now',
  'Usa selectores semánticos': 'Uses semantic selectors',
  'Las acciones asíncronas usan await (aviso)': 'Async actions use await (warning)',
}

export function isUnspecified(value: string | undefined | null) {
  if (!value) return true
  return UNSPECIFIED_VALUES.has(value.trim().toLowerCase())
}

export function formatEnvironmentValue(value: string | undefined | null) {
  return isUnspecified(value) ? 'Not specified' : value!.trim()
}

export function isBugResult(value: unknown): value is BugResult {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<BugResult>
  const environment = data.environment
  const gate = data.quality_gate

  return typeof data.title === 'string'
    && ['Low', 'Medium', 'High', 'Critical'].includes(data.severity ?? '')
    && !!environment
    && ['browser', 'url', 'os'].every((key) => typeof environment[key as keyof typeof environment] === 'string')
    && Array.isArray(data.steps)
    && data.steps.every((step) => typeof step === 'string')
    && typeof data.expected === 'string'
    && typeof data.actual === 'string'
    && Array.isArray(data.missing_info)
    && data.missing_info.every((item) => typeof item === 'string')
    && typeof data.playwright_test === 'string'
    && !!gate
    && typeof gate.passed === 'number'
    && typeof gate.total === 'number'
    && Array.isArray(gate.checks)
    && gate.checks.every((check) => typeof check.name === 'string' && typeof check.ok === 'boolean')
}

export function translateCheckName(name: string) {
  return LEGACY_CHECK_NAMES[name] ?? name
}

export function getReadiness(result: BugResult): Readiness {
  const gate = result.quality_gate
  const blockingChecks: QualityCheck[] = gate.checks.slice(0, gate.total)
  const failedChecks = blockingChecks.filter((check) => !check.ok)
  const failedCount = Math.max(failedChecks.length, gate.total - gate.passed)
  const missingInfo = result.missing_info.map((item) => item.trim()).filter(Boolean)
  const hasUrl = !isUnspecified(result.environment.url)

  if (gate.total <= 0 || gate.passed < gate.total || failedChecks.length > 0) {
    return {
      status: 'draft',
      label: 'Draft',
      reasons: [
        `${failedCount || 1} blocking Quality Gate ${failedCount === 1 ? 'check' : 'checks'} failed.`,
        ...failedChecks.map((check) => `Review: ${translateCheckName(check.name)}.`),
      ],
    }
  }

  if (missingInfo.length > 0 || !hasUrl) {
    return {
      status: 'needs-configuration',
      label: 'Needs configuration',
      reasons: [
        'All blocking Quality Gate checks passed.',
        ...(hasUrl ? [] : ['The application URL is not specified.']),
        ...(missingInfo.length > 0
          ? [`${missingInfo.length} missing ${missingInfo.length === 1 ? 'detail was' : 'details were'} reported.`]
          : []),
      ],
    }
  }

  return {
    status: 'ready',
    label: 'Ready for execution',
    reasons: [
      'All blocking Quality Gate checks passed.',
      'No missing information was reported.',
      'An application URL is available.',
    ],
  }
}

export function extractAssertions(code: string) {
  return code
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /\bexpect\s*\(/.test(line))
    .slice(0, 6)
}

export function buildPreconditions(result: BugResult) {
  const preconditions: string[] = []
  const url = formatEnvironmentValue(result.environment.url)
  const browser = formatEnvironmentValue(result.environment.browser)
  const os = formatEnvironmentValue(result.environment.os)

  if (url !== 'Not specified') {
    preconditions.push(`Application reachable at ${url}.`)
  }
  if (browser !== 'Not specified' && os !== 'Not specified') {
    preconditions.push(`Test environment: ${browser} on ${os}.`)
  } else if (browser !== 'Not specified') {
    preconditions.push(`Test environment: ${browser}.`)
  }

  return preconditions
}

export function modeLabel(mode: TestMode) {
  return mode === 'ui' ? 'Web UI testing' : 'API testing'
}

export function modeTech(mode: TestMode) {
  return mode === 'ui' ? 'Playwright' : 'Playwright API'
}

export function scriptFilename(mode: TestMode) {
  return mode === 'ui' ? 'repro-ui.spec.ts' : 'repro-api.spec.ts'
}

export const SEVERITY_CLASSES: Record<Severity, string> = {
  Low: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  High: 'border-orange-200 bg-orange-50 text-orange-800',
  Critical: 'border-rose-200 bg-rose-50 text-rose-800',
}

export const SEVERITY_DOT_CLASSES: Record<Severity, string> = {
  Low: 'bg-emerald-600',
  Medium: 'bg-amber-500',
  High: 'bg-orange-500',
  Critical: 'bg-rose-600',
}
