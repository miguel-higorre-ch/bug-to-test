export type Severity = 'Low' | 'Medium' | 'High' | 'Critical'
export type TestMode = 'ui' | 'api'
export type InputMethod = 'description' | 'ticket'
export type ReadinessStatus = 'ready' | 'needs-configuration' | 'draft'

export type EnvironmentInfo = {
  browser: string
  url: string
  os: string
}

export type QualityCheck = {
  name: string
  ok: boolean
}

export type QualityGate = {
  passed: number
  total: number
  checks: QualityCheck[]
}

export type BugResult = {
  title: string
  severity: Severity
  environment: EnvironmentInfo
  steps: string[]
  expected: string
  actual: string
  missing_info: string[]
  playwright_test: string
  quality_gate: QualityGate
}

export type AdditionalContext = {
  appUrl: string
  environment: string
  device: string
  errorMessage: string
  notes: string
}

export type Readiness = {
  status: ReadinessStatus
  label: string
  reasons: string[]
}

export type ExampleScenario = {
  id: string
  title: string
  category: string
  description: string
  input: string
  mode: TestMode
}
