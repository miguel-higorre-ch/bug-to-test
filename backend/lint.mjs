const SCORED_CHECKS = 4

const ACTION_PATTERN = /\.(?:click|fill|check|uncheck|selectOption|hover|press|goto|get|post|put|patch|delete|fetch)\s*\(/g
const LOCATOR_PATTERN = /\.(?:locator|\$)\s*\(\s*(['"`])([\s\S]*?)\1/g

function hasFragileSelector(code) {
  for (const match of code.matchAll(LOCATOR_PATTERN)) {
    const selector = match[2].trim()
    if (/^(?:xpath\s*=|\/\/|\.\/)/i.test(selector)) return true
    if (/^text=/i.test(selector)) continue
    if (/^(?:#|\.|\[)/.test(selector) || /[#.>+~:]|\[[^\]]+\]|\s/.test(selector)) return true
    if (/^[a-z][a-z\d-]*$/i.test(selector)) return true
  }

  return false
}

function hasUnawaitedAction(code) {
  for (const match of code.matchAll(ACTION_PATTERN)) {
    const lineStart = code.lastIndexOf('\n', match.index) + 1
    const statementPrefix = code.slice(lineStart, match.index)
    if (!/\bawait\b/.test(statementPrefix)) return true
  }

  return false
}

/**
 * Evalúa el test generado con cuatro reglas bloqueantes y un aviso de await.
 * El aviso se incluye en checks pero no participa en passed/total.
 * @param {string} code
 */
export function lint(code) {
  const source = typeof code === 'string' ? code : ''
  const checks = [
    { name: 'Includes at least one expect()', ok: /\bexpect\s*\(/.test(source) },
    { name: 'Does not use waitForTimeout', ok: !/\bwaitForTimeout\b/.test(source) },
    {
      name: 'Does not use Math.random or Date.now',
      ok: !/\bMath\s*\.\s*random\s*\(|\bDate\s*\.\s*now\s*\(/.test(source),
    },
    {
      name: 'Uses semantic selectors',
      ok: !/\bxpath\s*=|\.locator\(\s*['"`]\s*(?:\/\/|\.\/)/i.test(source)
        && !hasFragileSelector(source),
    },
  ]

  checks.push({
    name: 'Async actions use await (warning)',
    ok: !hasUnawaitedAction(source),
  })

  return {
    passed: checks.slice(0, SCORED_CHECKS).filter((check) => check.ok).length,
    total: SCORED_CHECKS,
    checks,
  }
}
