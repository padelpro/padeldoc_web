import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// The copy rules (CW4, Kevin 20 Dec 2026): no em dash in what a visitor reads, no "in one place", no "Tap to" or
// "Click to". Every copy file in app/_copy (keys starting "_" are notes, not copy) and every page and part, comments taken
// out. What broke a rule on 20 Dec is listed below, for Kevin to choose: the lists only get shorter. Fix one and take it
// off its list; the test fails on a list entry that no longer breaks the rule.
const APP = fileURLToPath(new URL('.', import.meta.url))
const RULES: Record<string, RegExp> = { emDash: /—/, onePlace: /in one place/i, tapTo: /\b(tap|click) to\b/i }

const JSON_ALLOWED: Record<string, string[]> = {
  onePlace: [
    'launch.json meta.description',
    'launch.json prices.cards[2].line', // LOCKED in CW3: the clubs card
    'launch.json prices.get.lines[0]', // LOCKED in CW3: "Your players, in one place"
    'players.json line', 'players.json faq[1].a', // /players, which redirects on the live site
  ],
}
const CODE_ALLOWED: Record<string, Record<string, number>> = {
  emDash: { 'about/page.tsx': 1 }, // the tab title, "About — The Padel Doc"
  onePlace: { 'legal/privacy-content.ts': 1 }, // the privacy notice's version history: the notice's own words
  tapTo: { 'tools-data.ts': 1 }, // the Scoreboard's "tap to score each point"
}

function values(o: unknown, path: string, out: [string, string][]): [string, string][] {
  if (typeof o === 'string') out.push([path, o])
  else if (Array.isArray(o)) o.forEach((v, i) => values(v, `${path}[${i}]`, out))
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!k.startsWith('_')) values(v, path ? `${path}.${k}` : k, out)
  return out
}
function sources(d: string, out: string[] = []): string[] {
  for (const f of readdirSync(d)) {
    const p = join(d, f)
    if (statSync(p).isDirectory()) { if (f !== '_copy') sources(p, out) } else if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) out.push(p)
  }
  return out
}
const codeLines = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).split('\n').map((l) => l.replace(/(^|[^:"'`])\/\/.*$/, '$1'))

test('CW4: copy files: no em dash, no "in one place", no "Tap to" or "Click to", beyond the list', () => {
  const found: Record<string, string[]> = { emDash: [], onePlace: [], tapTo: [] }
  const dir = join(APP, '_copy')
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    for (const [p, v] of values(JSON.parse(readFileSync(join(dir, f), 'utf8')), '', [])) {
      for (const [r, re] of Object.entries(RULES)) if (re.test(v)) found[r].push(`${f} ${p}`)
    }
  }
  for (const r of Object.keys(RULES)) {
    const allowed = JSON_ALLOWED[r] || []
    assert.deepEqual(found[r].filter((k) => !allowed.includes(k)), [], `${r}: new copy breaks the rule`)
    assert.deepEqual(allowed.filter((k) => !found[r].includes(k)), [], `${r}: fixed, so take it off the list`)
  }
})

test('CW4: pages and parts: the same rules outside comments, beyond the list', () => {
  const found: Record<string, Record<string, number>> = { emDash: {}, onePlace: {}, tapTo: {} }
  for (const f of sources(APP)) {
    const rel = relative(APP, f).replace(/\\/g, '/')
    for (const l of codeLines(readFileSync(f, 'utf8'))) for (const [r, re] of Object.entries(RULES)) if (re.test(l)) found[r][rel] = (found[r][rel] || 0) + 1
  }
  for (const r of Object.keys(RULES)) {
    const allowed = CODE_ALLOWED[r] || {}
    for (const [f, n] of Object.entries(found[r])) assert.ok(n <= (allowed[f] || 0), `${r}: ${f} has ${n} lines, at most ${allowed[f] || 0}`)
    for (const [f, n] of Object.entries(allowed)) assert.equal(found[r][f] || 0, n, `${r}: ${f} has fewer now, so lower its number`)
  }
})
