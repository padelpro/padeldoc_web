// A refused key is not sent again (Kevin 22 Dec 2026). Run with `npm test`. Every key here is made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { markOf, wasRefused, noteRefusal, REFUSED_KEY, REFUSED_MS } from './refused.ts'

const store = () => { const m = new Map<string, string>(); return { getItem: (n: string) => m.get(n) ?? null, setItem: (n: string, v: string) => { m.set(n, v) }, m } }
const K = 'a'.repeat(64), OTHER = 'b'.repeat(64)

test('only the Worker\'s own refusal of the key marks it, for a day; the key itself is never kept', () => {
  const s = store(), now = 1_800_000_000_000
  for (const [st, body] of [[429, { error: 'Too many failed attempts' }], [403, { error: 'This account is suspended.' }], [403, null], [500, { error: 'Invalid coach key' }]] as const) assert.equal(noteRefusal(s, K, st, body, now), false)
  assert.equal(wasRefused(s, K, now), false)
  assert.equal(noteRefusal(s, K, 403, { error: 'Invalid coach key' }, now), true)
  assert.equal(wasRefused(s, K, now + 1000), true)
  assert.equal(wasRefused(s, OTHER, now + 1000), false, 'a new sign-in is a new key')
  assert.equal(wasRefused(s, K, now + REFUSED_MS + 1), false)
  assert.ok(!String(s.m.get(REFUSED_KEY)).includes('aaaa'))
})
test('the marks are the tools\' own (keySwap.js markOf), so one side knows what the other found', () => {
  assert.deepEqual([markOf('abc'), markOf(K)], ['7aigaz1nki2gl', '1obvw5hpg95qr'])   // what keySwap.js gives for the same two
})
test('the header asks before it sends', () => {
  const src = readFileSync(new URL('./signed-in-header.tsx', import.meta.url), 'utf8')
  assert.match(src, /if \(!found \|\| wasRefused\(window\.localStorage, found\.key\)\) return \{ phase: 'out' \}/)
  assert.ok(src.indexOf('wasRefused(window') < src.indexOf('await fetch(ME_URL'))
  assert.match(src, /if \(res\.status === 403\) noteRefusal\(window\.localStorage, found\.key, 403, await res\.json\(\)\.catch\(\(\) => null\)\)/)
})
