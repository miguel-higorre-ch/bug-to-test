import { useState } from 'react'

function App() {
  const [input, setInput] = useState('')
  const [response, setResponse] = useState('')

  async function generate() {
    const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
    if (!apiUrl) {
      setResponse('VITE_API_URL no está configurada.')
      return
    }

    try {
      const result = await fetch(`${apiUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, mode: 'ui' }),
      })
      setResponse(await result.text())
    } catch {
      setResponse('No se pudo conectar con la API.')
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-16 text-slate-900">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-700">Bug-to-Test</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">El bug nace con un test ejecutable.</h1>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label htmlFor="bug-input" className="font-semibold">Describe el bug</label>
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

      {response && (
        <section aria-live="polite" className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-slate-100">
          <h2 className="font-semibold">Respuesta de la API</h2>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words text-sm">{response}</pre>
        </section>
      )}
    </main>
  )
}

export default App
