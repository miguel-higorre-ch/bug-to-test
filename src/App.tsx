import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import JSZip from 'jszip'
import { AdditionalContextSection } from './components/AdditionalContextSection'
import { BugDescriptionForm } from './components/BugDescriptionForm'
import { ExampleScenarios } from './components/ExampleScenarios'
import { GenerateTestButton } from './components/GenerateTestButton'
import { GenerationProgress } from './components/GenerationProgress'
import { HeroSection } from './components/HeroSection'
import { InputMethodSelector } from './components/InputMethodSelector'
import { ResultView } from './components/ResultView'
import { SectionIntro } from './components/SectionIntro'
import { TestModeSelector } from './components/TestModeSelector'
import { AlertCircleIcon, CheckCircleIcon } from './components/icons'
import { examples } from './data/examples'
import {
  buildRequestInput,
  EMPTY_CONTEXT,
  isValidHttpUrl,
  MAX_INPUT_LENGTH,
} from './lib/request'
import {
  formatEnvironmentValue,
  getReadiness,
  isBugResult,
  modeLabel,
  scriptFilename,
  translateCheckName,
} from './lib/result'
import type {
  AdditionalContext,
  BugResult,
  ExampleScenario,
  InputMethod,
  TestMode,
} from './types'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.append(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()

  if (!copied) throw new Error('Copy failed')
}

function downloadBlob(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

function buildReport(result: BugResult, mode: TestMode) {
  const readiness = getReadiness(result)
  const checkLines = result.quality_gate.checks.map(
    (check) => `- [${check.ok ? 'x' : ' '}] ${translateCheckName(check.name)}`,
  )

  return [
    `# ${result.title}`,
    '',
    `**Severity:** ${result.severity}`,
    `**Testing type:** ${modeLabel(mode)}`,
    `**Browser:** ${formatEnvironmentValue(result.environment.browser)}`,
    `**URL:** ${formatEnvironmentValue(result.environment.url)}`,
    `**Operating system:** ${formatEnvironmentValue(result.environment.os)}`,
    '',
    '## Reproduction steps',
    ...result.steps.map((step, index) => `${index + 1}. ${step}`),
    '',
    '## Expected behavior',
    result.expected,
    '',
    '## Actual behavior',
    result.actual,
    '',
    '## Missing information',
    ...(result.missing_info.length > 0
      ? result.missing_info.map((item) => `- ${item}`)
      : ['- None reported']),
    '',
    '## Quality Gate',
    `${result.quality_gate.passed}/${result.quality_gate.total} blocking checks passed.`,
    ...checkLines,
    '',
    '## Test readiness',
    readiness.label,
    ...readiness.reasons.map((reason) => `- ${reason}`),
    '',
    '> The generated script has not been executed by Bug-to-Test.',
    '',
  ].join('\n')
}

function App() {
  const [mode, setMode] = useState<TestMode>('ui')
  const [inputMethod, setInputMethod] = useState<InputMethod>('description')
  const [drafts, setDrafts] = useState<Record<InputMethod, string>>({ description: '', ticket: '' })
  const [context, setContext] = useState<AdditionalContext>(EMPTY_CONTEXT)
  const [contextOpen, setContextOpen] = useState(false)
  const [result, setResult] = useState<BugResult | null>(null)
  const [resultMode, setResultMode] = useState<TestMode>('ui')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [urlError, setUrlError] = useState('')
  const [feedback, setFeedback] = useState('')

  const input = drafts[inputMethod]
  const requestInput = buildRequestInput(inputMethod, input, context)

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 4500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  useEffect(() => {
    if (!result) return
    const heading = document.getElementById('result-title')
    if (!heading) return
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }, [result])

  function handleModeChange(nextMode: TestMode) {
    setMode(nextMode)
    setErrorMessage('')
  }

  function handleInputMethodChange(nextMethod: InputMethod) {
    setInputMethod(nextMethod)
    setErrorMessage('')
  }

  function handleInputChange(value: string) {
    setDrafts((previous) => ({ ...previous, [inputMethod]: value }))
    setErrorMessage('')
  }

  function handleContextChange(field: keyof AdditionalContext, value: string) {
    setContext((previous) => ({ ...previous, [field]: value }))
    if (field === 'appUrl') setUrlError('')
    setErrorMessage('')
  }

  function handleSelectExample(example: ExampleScenario) {
    setMode(example.mode)
    setInputMethod('description')
    setDrafts((previous) => ({ ...previous, description: example.input }))
    setResult(null)
    setErrorMessage('')
    setUrlError('')
    setFeedback(`"${example.title}" example loaded. Review it, then generate.`)
    window.requestAnimationFrame(() => document.getElementById('bug-input')?.focus())
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLoading) return

    setErrorMessage('')
    setUrlError('')
    setFeedback('')

    if (!input.trim()) {
      setErrorMessage(
        inputMethod === 'ticket'
          ? 'Paste a ticket or bug report before generating.'
          : 'Describe the bug before generating.',
      )
      document.getElementById('bug-input')?.focus()
      return
    }

    if (context.appUrl.trim() && !isValidHttpUrl(context.appUrl.trim())) {
      setUrlError('Enter a valid URL starting with http:// or https://.')
      setContextOpen(true)
      window.requestAnimationFrame(() => document.getElementById('context-url')?.focus())
      return
    }

    if (requestInput.length > MAX_INPUT_LENGTH) {
      setErrorMessage(
        `The description plus additional context is ${requestInput.length.toLocaleString('en-US')} characters. Shorten it to ${MAX_INPUT_LENGTH.toLocaleString('en-US')} or fewer.`,
      )
      return
    }

    const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
    if (!apiUrl) {
      setErrorMessage('The generation service is not configured for this deployment. Set VITE_API_URL and reload.')
      return
    }

    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch(`${apiUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: requestInput, mode }),
      })
      const data: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        if (response.status === 400) {
          setErrorMessage('The request was rejected. Check the description and try again.')
        } else if (response.status >= 500) {
          setErrorMessage('Generation failed. Please try again.')
        } else {
          setErrorMessage('The generation service returned an error. Please try again.')
        }
        return
      }

      if (!isBugResult(data)) {
        setErrorMessage('The service returned an unexpected response. Please try again.')
        return
      }

      setResult(data)
      setResultMode(mode)
    } catch {
      setErrorMessage('Could not reach the generation service. Check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCopyScript() {
    if (!result) return
    try {
      await copyText(result.playwright_test)
      setErrorMessage('')
      setFeedback('Playwright script copied to clipboard.')
    } catch {
      setErrorMessage('Could not copy to the clipboard. Select the code and copy it manually.')
    }
  }

  function handleDownloadScript() {
    if (!result) return
    downloadBlob(
      new Blob([result.playwright_test], { type: 'text/plain;charset=utf-8' }),
      scriptFilename(resultMode),
    )
    setFeedback(`${scriptFilename(resultMode)} downloaded.`)
  }

  async function handleDownloadZip() {
    if (!result) return
    setErrorMessage('')

    try {
      const zip = new JSZip()
      zip.file('bug-report.md', buildReport(result, resultMode))
      zip.file('repro.spec.ts', result.playwright_test)
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(blob, 'bug-to-test.zip')
      setFeedback('ZIP downloaded.')
    } catch {
      setErrorMessage('Could not create the ZIP. Please try again.')
    }
  }

  function handleAddDetails() {
    setFeedback('')
    setContextOpen(true)
    window.requestAnimationFrame(() => {
      const field = document.getElementById('context-url')
      field?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' })
      window.setTimeout(() => field?.focus({ preventScroll: true }), 250)
    })
  }

  function handleEditDetails() {
    setErrorMessage('')
    document.getElementById('workspace')?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    window.setTimeout(() => document.getElementById('bug-input')?.focus({ preventScroll: true }), 250)
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="border-b border-line bg-white/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <a href="#" aria-label="Bug-to-Test home" className="flex items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-sm font-bold text-white">B</span>
            <span className="text-sm font-semibold tracking-tight text-ink">Bug-to-Test</span>
          </a>
          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            AI-powered QA assistant
          </span>
        </div>
      </header>

      <main className="flex-1">
        <HeroSection />

        <section
          id="workspace"
          aria-label="Test generator"
          className="mx-auto mt-8 max-w-5xl scroll-mt-6 px-4 sm:px-6"
        >
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
            <form onSubmit={handleGenerate} noValidate>
              <div className="p-5 sm:p-7">
                <SectionIntro
                  step="01"
                  title="Choose your test type"
                  description="Pick the target you want the generated test to exercise. You can change it at any time."
                />
                <TestModeSelector mode={mode} onChange={handleModeChange} />
              </div>

              <div className="border-t border-line p-5 sm:p-7">
                <SectionIntro
                  step="02"
                  title="Describe the issue"
                  description="Start with a bug description or paste an existing ticket. Natural language is enough."
                />
                <ExampleScenarios examples={examples} onSelect={handleSelectExample} />

                <div className="mt-6">
                  <InputMethodSelector method={inputMethod} onChange={handleInputMethodChange} />
                  <BugDescriptionForm
                    method={inputMethod}
                    value={input}
                    totalLength={requestInput.length}
                    onChange={handleInputChange}
                  />
                </div>

                <AdditionalContextSection
                  open={contextOpen}
                  context={context}
                  urlError={urlError}
                  onToggle={() => setContextOpen((open) => !open)}
                  onChange={handleContextChange}
                />
              </div>

              <div className="border-t border-line bg-slate-50/70 p-5 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-xl">
                    <GenerateTestButton isLoading={isLoading} />
                    <p id="generate-hint" className="mt-2 text-sm leading-6 text-muted">
                      You&apos;ll get a structured bug report, reproduction steps, a Playwright script, and a
                      deterministic Quality Gate result. The script is a draft until you run it.
                    </p>
                  </div>
                  <p className="text-xs leading-5 text-muted sm:max-w-44">
                    No source code, existing tests, or API docs required.
                  </p>
                </div>

                {errorMessage && (
                  <div
                    id="request-error"
                    role="alert"
                    className="mt-4 flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
                  >
                    <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                    <p>{errorMessage}</p>
                  </div>
                )}

                {isLoading && <GenerationProgress />}
              </div>
            </form>
          </div>
          <p className="mt-3 px-1 text-xs leading-5 text-muted">
            OpenAPI spec import is not supported by the current generation API. Paste the relevant operation
            details in the description instead.
          </p>
        </section>

        {result && (
          <ResultView
            result={result}
            mode={resultMode}
            onEdit={handleEditDetails}
            onCopyScript={handleCopyScript}
            onDownloadScript={handleDownloadScript}
            onDownloadZip={handleDownloadZip}
            onAddDetails={handleAddDetails}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Bug-to-Test · From bug report to executable test.</p>
          <p>Generated scripts are drafts. Review them before running.</p>
        </div>
      </footer>

      {feedback && (
        <div
          role="status"
          aria-atomic="true"
          className="toast-enter fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-900 shadow-lg"
        >
          <span className="flex items-center gap-2">
            <CheckCircleIcon className="h-4 w-4 shrink-0 text-success" />
            {feedback}
          </span>
        </div>
      )}
    </div>
  )
}

export default App
