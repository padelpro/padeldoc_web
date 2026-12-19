// /analyser moves to /analyse for good (padel-coach-src TW19, Kevin 18 Dec 2026). Netlify serves the rule (netlify.toml),
// so it can't be tried on a local build: this reads the rule and follows it the way Netlify does. Run with `npm test`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8')
// The [[redirects]] blocks, each { from, to, status, force }.
const rules = toml.split('[[redirects]]').slice(1).map((b) => {
  const get = (k: string) => { const m = b.match(new RegExp(`^\\s*${k}\\s*=\\s*(.+)$`, 'm')); return m ? m[1].trim().replace(/^"|"$/g, '') : null }
  return { from: get('from'), to: get('to'), status: Number(get('status')), force: get('force') === 'true' }
})
// Where Netlify sends an address: the first rule that matches, a /* splat carried into :splat, the query kept. A rule
// without a splat matches its path with a trailing slash too (seen live 19 Dec 2026: "/analyser" took "/analyser/").
function follow(url: string) {
  const [path, query = ''] = url.split('?')
  for (const r of rules) {
    if (!r.from) continue
    const star = r.from.endsWith('/*')
    const base = star ? r.from.slice(0, -2) : r.from
    if (star ? path.startsWith(base + '/') : path === r.from || path === r.from + '/') {
      const to = (r.to || '').replace(':splat', star ? path.slice(base.length + 1) : '')
      return { status: r.status, to: to + (query ? `?${query}` : '') }
    }
  }
  return null
}

test('/analyser and /analyser/ go to /analyse/ with one 301, before any other rule', () => {
  assert.deepEqual(follow('/analyser'), { status: 301, to: '/analyse/' })
  assert.deepEqual(follow('/analyser/'), { status: 301, to: '/analyse/' })
  assert.deepEqual(follow('/analyser/?from=x'), { status: 301, to: '/analyse/?from=x' })
  const i = rules.findIndex((r) => r.from === '/analyser')
  assert.ok(i >= 0 && rules[i].force && rules[i + 1].from === '/analyser/*' && rules[i + 1].force, 'both rules, forced')
})

test('anything under /analyser keeps its path and its query', () => {
  assert.deepEqual(follow('/analyser?jump=cmj'), { status: 301, to: '/analyse/?jump=cmj' })
  assert.deepEqual(follow('/analyser/index.html?a=1&b=2'), { status: 301, to: '/analyse/index.html?a=1&b=2' })
})

test('the Analyser\'s own address is not moved, and nothing else starting with /analys is', () => {
  assert.equal(follow('/analyse'), null)
  assert.equal(follow('/analyse/'), null)
  assert.equal(follow('/analysers'), null)
})
