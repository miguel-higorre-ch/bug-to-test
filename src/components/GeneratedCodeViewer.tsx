import type { ReactNode } from 'react'
import type { TestMode } from '../types'
import { scriptFilename } from '../lib/result'
import { CodeIcon, CopyIcon, DownloadIcon } from './icons'

type Props = {
  code: string
  mode: TestMode
  onCopy: () => void
  onDownload: () => void
}

const TOKEN_PATTERN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|test|describe|async|await|expect|const|let|var|function|return|if|else|try|catch|new|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g

const KEYWORDS = new Set([
  'import', 'from', 'test', 'describe', 'async', 'await', 'expect', 'const', 'let', 'var',
  'function', 'return', 'if', 'else', 'try', 'catch', 'new', 'true', 'false', 'null', 'undefined',
])

function highlightTest(code: string): ReactNode[] {
  return code.split(TOKEN_PATTERN).map((token, index) => {
    if (token.startsWith('//') || token.startsWith('/*')) {
      return <span key={index} className="text-slate-500 italic">{token}</span>
    }
    if (/^["'`]/.test(token)) {
      return <span key={index} className="text-emerald-300">{token}</span>
    }
    if (KEYWORDS.has(token)) {
      return <span key={index} className="text-violet-300">{token}</span>
    }
    if (/^\d/.test(token)) {
      return <span key={index} className="text-amber-300">{token}</span>
    }
    return token
  })
}

export function GeneratedCodeViewer({ code, mode, onCopy, onDownload }: Props) {
  const filename = scriptFilename(mode)
  const lines = code.split('\n')

  return (
    <section aria-labelledby="code-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id="code-heading" className="text-lg font-semibold text-ink">Generated automation script</h3>
          <p className="mt-1 text-sm text-muted">Review the code and run it in your Playwright project.</p>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-300">
            <CodeIcon className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="truncate font-mono">{filename}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="shrink-0 text-slate-400">{mode === 'ui' ? 'TypeScript · Playwright' : 'TypeScript · Playwright API'}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              Copy
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download
            </button>
          </div>
        </div>

        <div className="flex">
          <div aria-hidden="true" className="shrink-0 select-none border-r border-white/10 px-3 py-4 text-right font-mono text-xs leading-6 text-slate-600">
            {lines.map((_, index) => <div key={index}>{index + 1}</div>)}
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto">
            <pre className="p-4 font-mono text-[13px] leading-6 text-slate-100"><code>{highlightTest(code)}</code></pre>
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">Generated code has not been executed by Bug-to-Test.</p>
    </section>
  )
}
