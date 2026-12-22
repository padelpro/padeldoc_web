// A key the Worker has refused is never sent again (Kevin 22 Dec 2026): the website's half of padel-coach-src
// src/coach/deadKeys.js, with the same storage and the same marks, so a key refused on a tool page isn't tried here and
// the other way round. The marks are keySwap.js markOf (FNV-1a twice): enough to know a key again, never the key.
// Pure apart from the storage passed in. Tested in refused.test.ts.
export const REFUSED_KEY = 'pc_key_refused'   // [[mark, ms]]
export const REFUSED_MS = 24 * 3600 * 1000
export const REFUSED_WORDS = 'Invalid coach key'
const KEEP = 12

export type Store = { getItem: (name: string) => string | null; setItem: (name: string, value: string) => void }

export function markOf(key: string): string {
  let a = 0x811c9dc5, b = 0x01000193
  for (let i = 0; i < key.length; i++) {
    a = Math.imul(a ^ key.charCodeAt(i), 0x01000193)
    b = Math.imul(b ^ key.charCodeAt(key.length - 1 - i), 0x01000193)
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}
function marks(store: Store, now: number): Array<[string, number]> {
  try {
    const v: unknown = JSON.parse(store.getItem(REFUSED_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is [string, number] => Array.isArray(x) && typeof x[0] === 'string' && Number(x[1]) > now - REFUSED_MS && Number(x[1]) <= now) : []
  } catch { return [] }
}
export const wasRefused = (store: Store, key: string, now = Date.now()): boolean => marks(store, now).some((x) => x[0] === markOf(key))

// After an answer: only the Worker's own refusal of this key marks it. A 429, a suspended account or a fault does not.
export function noteRefusal(store: Store, key: string, status: number, body: unknown, now = Date.now()): boolean {
  if (status !== 403 || !body || typeof body !== 'object' || (body as { error?: unknown }).error !== REFUSED_WORDS) return false
  const m = markOf(key)
  try { store.setItem(REFUSED_KEY, JSON.stringify([...marks(store, now).filter((x) => x[0] !== m), [m, now]].slice(-KEEP))) } catch { return false }
  return true
}
