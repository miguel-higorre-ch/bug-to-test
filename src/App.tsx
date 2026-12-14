import { useState } from 'react'
import JSZip from 'jszip'

type Severity = 'Low' | 'Medium' | 'High' | 'Critical'
type Result = {
  title: string
  severity: Severity
  environment: { browser: string; url: string; os: string }
  steps: string[]
  expected: string
  actual: string
  missing_info: string[]
  playwright_test: string
  quality_gate: {
    passed: number
    total: number
    checks: { name: string; ok: boolean }[]
  }
}

type ResultTab = 'report' | 'test' | 'questions'
type TestMode = 'ui' | 'api'

const examples: { title: string; description?: string; input: string; mode: TestMode }[] = [
  {
    title: 'Carrito negativo',
    description: 'El total cae por debajo de cero al quitar un artículo.',
    input: 'Al quitar un artículo con descuento, el total del carrito pasa a ser negativo. Esperaba que el total no bajara de cero.',
    mode: 'ui',
  },
  {
    title: 'POST /users devuelve 500',
    description: 'Un correo existente debe responder con 409 Conflict.',
    input: 'POST /users devuelve 500 cuando el correo ya existe. Esperaba 409 Conflict y un mensaje que indique que el usuario ya existe.',
    mode: 'api',
  },
  {
    title: 'Guardar no responde en móvil',
    input: 'En móvil, al dejar vacío el campo obligatorio y pulsar Guardar, el botón no responde. Esperaba ver un mensaje de validación junto al campo.',
    mode: 'ui',
  },
]

function ModeIcon({ mode }: { mode: TestMode }) {
  return mode === 'ui' ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><circle cx="19" cy="6" r="2" />
      <path d="M7 6h5a3 3 0 0 1 3 3v6a3 3 0 0 0 3 3M15 6h2" />
    </svg>
  )
}

function highlightTest(code: string) {
  const tokenPattern = /(\b(?:test|async|await|expect|const|let|import|from)\b|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g

  return code.split(tokenPattern).map((token, index) => {
    if (/^(test|async|await|expect|const|let|import|from)$/.test(token)) {
      return <span className="text-violet-300" key={index}>{token}</span>
    }
    if (/^("|'|`)/.test(token)) {
      return <span className="text-emerald-300" key={index}>{token}</span>
    }
    return token
  })
}

function isResult(value: unknown): value is Result {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<Result>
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
    && typeof data.playwright_test === 'string'
    && !!gate
    && typeof gate.passed === 'number'
    && typeof gate.total === 'number'
    && Array.isArray(gate.checks)
    && gate.checks.every((check) => typeof check.name === 'string' && typeof check.ok === 'boolean')
}

function App() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [activeTab, setActiveTab] = useState<ResultTab>('report')
  const [showQualityChecks, setShowQualityChecks] = useState(false)
  const [mode, setMode] = useState<TestMode>('ui')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [feedback, setFeedback] = useState('')

  async function generate() {
    setErrorMessage('')
    setFeedback('')
    setResult(null)

    if (!input.trim()) {
      setErrorMessage('Escribe una descripción del bug antes de generar.')
      return
    }
    if (input.length > 4000) {
      setErrorMessage('La descripción no puede superar los 4000 caracteres.')
      return
    }

    const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
    if (!apiUrl) {
      setErrorMessage('La API aún no está configurada. Intenta de nuevo más tarde.')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`${apiUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, mode }),
      })
      const data: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        setErrorMessage(response.status === 400
          ? 'Entrada inválida. Revisa la descripción e inténtalo de nuevo.'
          : 'No se pudo generar. Intenta de nuevo.')
        return
      }

      if (isResult(data)) {
        setResult(data)
        setActiveTab('report')
        setShowQualityChecks(false)
        return
      }

      setErrorMessage('La API devolvió una respuesta inesperada. Intenta de nuevo.')
    } catch {
      setErrorMessage('No se pudo conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  async function copyTest() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.playwright_test)
      setFeedback('Test copiado al portapapeles.')
      setErrorMessage('')
    } catch {
      setErrorMessage('No se pudo copiar el test. Selecciónalo y cópialo manualmente.')
    }
  }

  async function downloadZip() {
    if (!result) return
    setErrorMessage('')
    setFeedback('')
    try {
    const report = [
      `# ${result.title}`,
      '',
      `**Severidad:** ${result.severity}`,
      `**Navegador:** ${result.environment.browser}`,
      `**URL:** ${result.environment.url}`,
      `**Sistema operativo:** ${result.environment.os}`,
      '',
      '## Pasos para reproducir',
      ...result.steps.map((step, index) => `${index + 1}. ${step}`),
      '',
      '## Resultado esperado',
      result.expected,
      '',
      '## Resultado actual',
      result.actual,
      '',
      '## Información pendiente',
      ...(result.missing_info.length ? result.missing_info.map((item) => `- ${item}`) : ['- Ninguna']),
      '',
    ].join('\n')

    const zip = new JSZip()
    zip.file('bug-report.md', report)
    zip.file('repro.spec.ts', result.playwright_test)

    const blob = await zip.generateAsync({ type: 'blob' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = 'bug-to-test.zip'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      setFeedback('ZIP descargado.')
    } catch {
      setErrorMessage('No se pudo crear el ZIP. Intenta de nuevo.')
    }
  }

  const severityClasses: Record<Severity, string> = {
    Low: 'bg-emerald-100 text-emerald-800',
    Medium: 'bg-amber-100 text-amber-800',
    High: 'bg-orange-100 text-orange-800',
    Critical: 'bg-rose-100 text-rose-800',
  }

  const tabs: { id: ResultTab; label: string }[] = [
    { id: 'report', label: 'Reporte' },
    { id: 'test', label: 'Test' },
    { id: 'questions', label: 'Preguntas pendientes' },
  ]

  return (
    <main aria-busy={isLoading} className="app-shell mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <header className="hero-panel">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-700"><span className="brand-mark" aria-hidden="true">B</span> Bug-to-Test</p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">El bug nace con un test ejecutable.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">Describe el problema y obtén pasos reproducibles, comportamiento esperado y un test automatizado listo para revisar.</p>
          </div>
          <span className="hero-spark" aria-hidden="true">&lt;/&gt;</span>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Capacidades">
          <li className="capability-pill">Playwright</li><li className="capability-pill">REST API</li><li className="capability-pill">Análisis con IA</li>
        </ul>
      </header>

      <section className="input-panel">
        <div>
          <p className="section-kicker">01 · Configura la prueba</p>
          <h2 className="section-title">¿Qué quieres probar?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Elige el tipo de test. Puedes cambiarlo cuando quieras.</p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-label="Modo de prueba">
          {([
            { id: 'ui' as const, title: 'Interfaz web', description: 'Reproduce interacciones en el navegador.', tech: 'Playwright' },
            { id: 'api' as const, title: 'API', description: 'Valida respuestas y comportamiento HTTP.', tech: 'Playwright API' },
          ]).map((option) => (
            <button key={option.id} type="button" aria-pressed={mode === option.id} className={`mode-card ${mode === option.id ? 'mode-card-selected' : ''}`} onClick={() => setMode(option.id)}>
              <span className="mode-icon"><ModeIcon mode={option.id} /></span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block font-semibold text-slate-900">{option.title}</span>
                <span className="mt-1 block text-sm leading-5 text-slate-600">{option.description}</span>
                <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{option.tech}</span>
              </span>
              <span className={`selection-dot ${mode === option.id ? 'selection-dot-active' : ''}`} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="mt-5">
          <p className="section-kicker">02 · Escenarios de ejemplo</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {examples.map((example) => (
              <button
                type="button"
                key={example.title}
                className="example-card"
                onClick={() => {
                  setInput(example.input)
                  setMode(example.mode)
                  setErrorMessage('')
                }}
              >
                <span className="block text-sm font-semibold text-slate-900">{example.title}</span>
                <span className="mt-1 block text-xs leading-5 text-slate-600">{example.description ?? 'Completa el formulario con este escenario.'}</span>
              </button>
            ))}
          </div>
        </div>

        <label htmlFor="bug-input" className="mt-6 block font-semibold text-slate-900">Describe el bug</label>
        <textarea
          id="bug-input"
          maxLength={4000}
          aria-describedby="bug-input-hint bug-input-count"
          className="bug-textarea mt-3 min-h-40 w-full rounded-xl border border-slate-300 p-4 outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          placeholder="¿Qué ocurrió y qué esperabas que ocurriera?"
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            setErrorMessage('')
          }}
        />
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-slate-600">
          <span id="bug-input-hint">Incluye lo que ocurrió y lo que esperabas.</span>
          <span id="bug-input-count" aria-live="polite">{input.length}/4000</span>
        </div>
        <button
          type="button"
          disabled={isLoading || !input.trim()}
          className="primary-button mt-4 rounded-xl px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={generate}
        >
          {isLoading ? 'Generando…' : 'Generar'}
        </button>
        {isLoading && <p role="status" className="mt-3 flex items-center gap-2 text-sm font-medium text-violet-800"><span className="loading-indicator" aria-hidden="true" />Generando reporte y test…</p>}
        {errorMessage && <p id="request-error" role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-900">{errorMessage}</p>}
        {feedback && <p aria-live="polite" className="mt-3 text-sm text-emerald-800">{feedback}</p>}
      </section>

      {result && (
        <section className="result-panel overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
            <div>
              <p className="section-kicker">Resultado generado</p>
              <p className="mt-1 text-sm text-slate-600">Revisa el reporte y el código antes de ejecutarlo.</p>
            </div>
            <span className="readiness-badge"><span className="readiness-dot" />Borrador · no ejecutado</span>
          </div>
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-4 pt-3" role="tablist" aria-label="Resultado generado">
            {tabs.map((tab) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                tabIndex={activeTab === tab.id ? 0 : -1}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                key={tab.id}
                className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-violet-700 ${activeTab === tab.id ? 'border-violet-700 text-violet-800' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                  event.preventDefault()
                  const direction = event.key === 'ArrowRight' ? 1 : -1
                  const currentIndex = tabs.findIndex((item) => item.id === tab.id)
                  const nextTab = tabs[(currentIndex + direction + tabs.length) % tabs.length]
                  setActiveTab(nextTab.id)
                  document.getElementById(`tab-${nextTab.id}`)?.focus()
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'report' && (
            <div role="tabpanel" id="panel-report" aria-labelledby="tab-report" className="grid gap-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-2xl font-bold">{result.title}</h2>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${severityClasses[result.severity] ?? 'bg-slate-100 text-slate-700'}`}>
                  {result.severity}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {Object.entries(result.environment ?? {}).map(([key, value]) => (
                  <div className="rounded-xl bg-slate-50 p-4" key={key}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{key}</p>
                    <p className="mt-1 break-words">{value || 'No especificado'}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold">Pasos para reproducir</h3>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-slate-700">
                  {result.steps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}
                </ol>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <h3 className="font-semibold text-emerald-900">Esperado</h3>
                  <p className="mt-2 text-emerald-950">{result.expected}</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-4">
                  <h3 className="font-semibold text-rose-900">Actual</h3>
                  <p className="mt-2 text-rose-950">{result.actual}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'test' && (
            <div role="tabpanel" id="panel-test" aria-labelledby="tab-test" className="p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Prueba Playwright</h2>
                  <p className="mt-1 text-sm text-slate-500">Código generado; revisa los datos y ejecútalo en tu proyecto.</p>
                </div>
                <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-violet-700" onClick={copyTest}>
                  Copiar test
                </button>
              </div>
              <div className="code-window mt-4 overflow-hidden rounded-xl">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-slate-300"><span>repro.spec.ts</span><span>TypeScript · Playwright</span></div>
                <pre className="overflow-x-auto p-5 text-sm leading-6 text-slate-100"><code>{highlightTest(result.playwright_test)}</code></pre>
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <div role="tabpanel" id="panel-questions" aria-labelledby="tab-questions" className="p-6">
              <h2 className="text-lg font-semibold">Preguntas pendientes</h2>
              {result.missing_info?.length ? (
                <ul className="mt-3 list-inside list-disc space-y-2 text-slate-700">
                  {result.missing_info.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
                </ul>
              ) : <p className="mt-3 text-slate-600">No se señalaron datos faltantes.</p>}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-5">
            <button
              type="button"
              aria-expanded={showQualityChecks}
              aria-controls="quality-gate-checks"
              className={`rounded-full px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 ${result.quality_gate?.passed === result.quality_gate?.total ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}
              onClick={() => setShowQualityChecks((visible) => !visible)}
            >
              Quality Gate: {result.quality_gate?.passed ?? 0}/{result.quality_gate?.total ?? 0}
            </button>
            {showQualityChecks && (
              <ul id="quality-gate-checks" className="mt-3 grid gap-2 sm:grid-cols-2">
                {(result.quality_gate?.checks ?? []).map((check, index) => (
                  <li key={`${index}-${check.name}`} className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm">
                    <span aria-hidden="true" className={check.ok ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>{check.ok ? '✓' : '✗'}</span>
                    <span>{check.name}</span>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-violet-700"
              onClick={downloadZip}
            >
              Descargar .zip
            </button>
          </div>
        </section>
      )}

    </main>
  )
}

export default App
