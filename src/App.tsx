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

const examples: { title: string; input: string; mode: TestMode }[] = [
  {
    title: 'Carrito negativo',
    input: 'Al quitar un artículo con descuento, el total del carrito pasa a ser negativo. Esperaba que el total no bajara de cero.',
    mode: 'ui',
  },
  {
    title: 'POST /users devuelve 500',
    input: 'POST /users devuelve 500 cuando el correo ya existe. Esperaba 409 Conflict y un mensaje que indique que el usuario ya existe.',
    mode: 'api',
  },
  {
    title: 'Guardar no responde en móvil',
    input: 'En móvil, al dejar vacío el campo obligatorio y pulsar Guardar, el botón no responde. Esperaba ver un mensaje de validación junto al campo.',
    mode: 'ui',
  },
]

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

function App() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [rawResponse, setRawResponse] = useState('')
  const [activeTab, setActiveTab] = useState<ResultTab>('report')
  const [showQualityChecks, setShowQualityChecks] = useState(false)
  const [mode, setMode] = useState<TestMode>('ui')
  const [downloadStatus, setDownloadStatus] = useState('')

  async function generate() {
    const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
    if (!apiUrl) {
      setRawResponse('VITE_API_URL no está configurada.')
      setResult(null)
      return
    }

    try {
      const response = await fetch(`${apiUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, mode }),
      })
      const text = await response.text()
      try {
        const data = JSON.parse(text) as Partial<Result>
        if (typeof data.title === 'string' && Array.isArray(data.steps)) {
          setResult(data as Result)
          setRawResponse('')
          setActiveTab('report')
          return
        }
      } catch {
        // El cuerpo no es JSON: se mantiene disponible para diagnóstico durante este slice.
      }
      setResult(null)
      setRawResponse(text || `HTTP ${response.status}`)
    } catch {
      setResult(null)
      setRawResponse('No se pudo conectar con la API.')
    }
  }

  async function copyTest() {
    if (result) await navigator.clipboard.writeText(result.playwright_test)
  }

  async function downloadZip() {
    if (!result) return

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
    setDownloadStatus('ZIP descargado.')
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
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-12 text-slate-900">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-700">Bug-to-Test</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">El bug nace con un test ejecutable.</h1>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label htmlFor="mode-select" className="font-semibold">Modo de prueba</label>
        <select
          id="mode-select"
          className="mt-2 block rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-700"
          value={mode}
          onChange={(event) => setMode(event.target.value as TestMode)}
        >
          <option value="ui">Interfaz (UI)</option>
          <option value="api">API</option>
        </select>

        <div className="mt-5">
          <p className="text-sm font-semibold text-slate-700">Prueba un ejemplo</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                type="button"
                key={example.title}
                className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium hover:border-indigo-500 hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-indigo-700"
                onClick={() => {
                  setInput(example.input)
                  setMode(example.mode)
                }}
              >
                {example.title}
              </button>
            ))}
          </div>
        </div>

        <label htmlFor="bug-input" className="mt-5 block font-semibold">Describe el bug</label>
        <textarea
          id="bug-input"
          className="mt-3 min-h-40 w-full rounded-xl border border-slate-300 p-4 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          placeholder="¿Qué ocurrió y qué esperabas que ocurriera?"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button
          type="button"
          className="mt-4 rounded-xl bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          onClick={generate}
        >
          Generar
        </button>
      </section>

      {result && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-4 pt-3" role="tablist" aria-label="Resultado generado">
            {tabs.map((tab) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                key={tab.id}
                className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-indigo-700 ${activeTab === tab.id ? 'border-indigo-700 text-indigo-800' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                onClick={() => setActiveTab(tab.id)}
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
                <h2 className="text-lg font-semibold">Prueba Playwright</h2>
                <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-700" onClick={copyTest}>
                  Copiar test
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 text-sm leading-6 text-slate-100"><code>{highlightTest(result.playwright_test)}</code></pre>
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
              className={`rounded-full px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${result.quality_gate?.passed === result.quality_gate?.total ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}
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
            {downloadStatus && <p aria-live="polite" className="mt-2 text-sm text-emerald-800">{downloadStatus}</p>}
            <button
              type="button"
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-700"
              onClick={downloadZip}
            >
              Descargar .zip
            </button>
          </div>
        </section>
      )}

      {rawResponse && (
        <section aria-live="polite" className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-slate-100">
          <h2 className="font-semibold">Respuesta de la API</h2>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words text-sm">{rawResponse}</pre>
        </section>
      )}
    </main>
  )
}

export default App
