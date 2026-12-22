// Sign out from the home page (TW8, Kevin 6 Dec 2026): the same sign-out as the tools' menu (padel-coach-src
// src/coach/session.js signOut), so the home page ends signed out. The keys leave this device (the tools' key, the
// club's key, the club last opened, the coach's current player), and each is revoked on the account by the Worker's own
// sign-out route (DELETE /v1/signin/session, the key in X-Coach-Key; an account's original key is never revoked there),
// fire and forget: the device is signed out whether or not the Worker answers.
// LOGIN1 (Kevin 22 Dec 2026): a device key made for an old long key waits in pc_key_swaps until the tools' next page load
// (padel-coach-src src/coach/keySwap.js). It is a good key, so it is revoked and cleared here too; pc_key_done is only
// marks of keys, and goes with them.
// More than one account saved on this device (the admin's switcher, src/coach/accounts.js pc_accounts): the menu then
// has "Sign out of this account" (which opens the next one) and "Sign out of all". Only the second ends signed out, so
// that is what Sign out is here: every saved key revoked and the list cleared. Each account's parked drafts stay on the
// device, as they do in the tools.
// Pure apart from the storage passed in; signed-in-header.tsx and site-menu.tsx draw the link. Tested in
// sign-out.test.ts. Keys are read, sent to the Worker and removed; never logged.
import { KEY_SLOTS } from './signed-in.ts'

// The same names as the tools' STORAGE (src/data.js): clubPick, currentPlayer; and accounts.js REG_KEY.
export const CLUB_PICK = 'pc_club_pick'
export const CURRENT_PLAYER = 'pc_current_player'
export const ACCOUNTS = 'pc_accounts'
export const KEY_SWAPS = 'pc_key_swaps'   // keySwap.js SWAPS_KEY: [{ from, to }]
export const KEY_DONE = 'pc_key_done'     // keySwap.js DONE_KEY
export const CLEARED: readonly string[] = [KEY_SLOTS.tools, KEY_SLOTS.club, CLUB_PICK, CURRENT_PLAYER, ACCOUNTS, KEY_SWAPS, KEY_DONE]
export const SIGN_OUT_PATH = '/v1/signin/session'

export type Store = { getItem: (name: string) => string | null; removeItem: (name: string) => void }

function json(store: Store, name: string): unknown {
  let raw: string | null = null
  try { raw = store.getItem(name) } catch { raw = null }   // storage blocked: as if empty
  if (raw == null) return null
  try { return JSON.parse(raw) } catch { return null }
}
const keyOf = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)

// Every account key on this device, each once: the tools' slot, the club's, each saved account's, then each waiting swap's.
export function keysOnDevice(store: Store): string[] {
  const out: string[] = []
  const add = (v: unknown) => { const k = keyOf(v); if (k && !out.includes(k)) out.push(k) }
  add(json(store, KEY_SLOTS.tools))
  add(json(store, KEY_SLOTS.club))
  const saved = json(store, ACCOUNTS)
  if (Array.isArray(saved)) for (const a of saved) if (a && typeof a === 'object') add((a as { key?: unknown }).key)
  const swaps = json(store, KEY_SWAPS)
  if (Array.isArray(swaps)) for (const x of swaps) if (x && typeof x === 'object') add((x as { to?: unknown }).to)
  return out
}

// Sign out on this device: everything in CLEARED goes. Returns the keys that were here, to revoke.
export function signOutHere(store: Store): string[] {
  const keys = keysOnDevice(store)
  for (const name of CLEARED) { try { store.removeItem(name) } catch { /* blocked: nothing was kept either */ } }
  return keys
}

// The Worker's sign-out for one key. keepalive: the request outlives the page going back to the home page.
export function revokeRequest(base: string, key: string): { url: string; init: { method: 'DELETE'; headers: Record<string, string>; keepalive: true } } {
  return { url: `${base}${SIGN_OUT_PATH}`, init: { method: 'DELETE', headers: { 'X-Coach-Key': key }, keepalive: true } }
}

// The whole of it: clear, revoke each key (never waited on for longer than waitMs), then go to the signed-out home page.
export async function signOutAndGoHome(
  store: Store, base: string, send: (url: string, init: RequestInit) => Promise<unknown>, go: (href: string) => void, waitMs = 2500,
): Promise<void> {
  const keys = signOutHere(store)
  const asked = keys.map((k) => { const r = revokeRequest(base, k); try { return Promise.resolve(send(r.url, r.init)).catch(() => null) } catch { return Promise.resolve(null) } })
  if (asked.length) await Promise.race([Promise.all(asked), new Promise((done) => setTimeout(done, waitMs))])
  go('/')
}
