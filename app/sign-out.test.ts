// Sign out from the home page (TW8, Kevin 6 Dec 2026). Run with `npm test`.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { keysOnDevice, signOutHere, revokeRequest, signOutAndGoHome, CLEARED, SIGN_OUT_PATH } from './sign-out.ts'
import { storedKey } from './signed-in.ts'

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
const H = JSON.parse(read('./_copy/header.json'))
const K = 'a'.repeat(64), C = 'b'.repeat(64), S = 'c'.repeat(64)
// A stand-in for localStorage. Every name and key here is made up.
function store(o: Record<string, string>) {
  const m = new Map(Object.entries(o))
  return { getItem: (n: string) => (m.has(n) ? (m.get(n) as string) : null), removeItem: (n: string) => { m.delete(n) }, names: () => [...m.keys()].sort() }
}
const j = JSON.stringify

test('what Sign out clears: the tools\' own names, and the saved accounts', () => {
  assert.deepEqual([...CLEARED], ['pc_vtag_coachkey', 'pc_club_key', 'pc_club_pick', 'pc_current_player', 'pc_accounts', 'pc_key_swaps', 'pc_key_done'])
  assert.equal(SIGN_OUT_PATH, '/v1/signin/session')
})

test('LOGIN1: a device key still waiting to take an old key\'s place is revoked and cleared too', () => {
  const s = store({ pc_vtag_coachkey: j(K), pc_key_swaps: j([{ from: K, to: S }, null, { from: C }]), pc_key_done: j(['abc>def']) })
  assert.deepEqual(signOutHere(s), [K, S])
  assert.deepEqual(s.names(), [])
})

test('one account: its key is found, everything of the sign-in goes, the rest of the device stays', () => {
  const s = store({ pc_vtag_coachkey: j(K), pc_current_player: j({ code: 'ab12cd', name: 'Aoife' }), pc_theme: j('dark'), pc_vtag_draft: j({ a: 1 }), other_site: 'x' })
  assert.deepEqual(keysOnDevice(s), [K])
  assert.deepEqual(signOutHere(s), [K])
  assert.deepEqual(s.names(), ['other_site', 'pc_theme', 'pc_vtag_draft'], 'the theme and a draft are not the sign-in')
  assert.equal(storedKey(s.getItem), null, 'the header now reads signed out')
  assert.deepEqual(signOutHere(s), [], 'twice is nothing more')
})

test('a coach who also runs a club: both keys; a club alone: its key and its pick', () => {
  const both = store({ pc_vtag_coachkey: j(K), pc_club_key: j(C), pc_club_pick: j('club_1') })
  assert.deepEqual(signOutHere(both), [K, C])
  assert.deepEqual(both.names(), [])
  assert.deepEqual(signOutHere(store({ pc_club_key: j(C), pc_club_pick: j('club_1') })), [C])
  assert.deepEqual(signOutHere(store({ pc_vtag_coachkey: j(K), pc_club_key: j(K) })), [K], 'the same key in both slots is revoked once')
})

test('several saved accounts (the admin\'s switcher): Sign out is the menu\'s "Sign out of all"', () => {
  const s = store({ pc_vtag_coachkey: j(K), pc_accounts: j([{ id: 'c1', name: 'Kay', role: 'coach', key: K }, { id: 'p1', name: 'Kay P', role: 'player', key: S }]),
    pc_acctpark_p1: j({ pc_vtag_draft: '{}' }) })
  assert.deepEqual(signOutHere(s), [K, S], 'the active key once, then the other saved key')
  assert.deepEqual(s.names(), ['pc_acctpark_p1'], 'the list goes; parked drafts stay, as in the tools')
  assert.equal(storedKey(s.getItem), null)
})

test('bad or blocked storage: no key, no error', () => {
  assert.deepEqual(keysOnDevice(store({ pc_vtag_coachkey: 'not json', pc_club_key: '42', pc_accounts: j({ key: K }) })), [])
  assert.deepEqual(keysOnDevice(store({ pc_accounts: j([null, 'x', { key: 7 }, { key: '  ' }, { key: S }]) })), [S])
  const blocked = { getItem: () => { throw new Error('blocked') }, removeItem: () => { throw new Error('blocked') } }
  assert.deepEqual(signOutHere(blocked), [])
})

test('the request: the Worker\'s own sign-out route, the key in its header, never in the address', () => {
  const r = revokeRequest('https://worker.example.test', K)
  assert.equal(r.url, 'https://worker.example.test/v1/signin/session')
  assert.deepEqual(r.init, { method: 'DELETE', headers: { 'X-Coach-Key': K }, keepalive: true })
  assert.equal(r.url.includes(K), false)
})

test('the whole of it: cleared first, each key revoked, then the home page; a Worker that fails or never answers changes nothing', async () => {
  const sent: Array<[string, string, string]> = []
  let went: string[] = []
  const s = store({ pc_vtag_coachkey: j(K), pc_club_key: j(C) })
  await signOutAndGoHome(s, 'https://w.example.test', async (url, init) => {
    assert.deepEqual(s.names(), [], 'storage is clear before anything is asked')
    sent.push([url, String(init.method), (init.headers as Record<string, string>)['X-Coach-Key']])
  }, (href) => went.push(href))
  assert.deepEqual(sent, [['https://w.example.test/v1/signin/session', 'DELETE', K], ['https://w.example.test/v1/signin/session', 'DELETE', C]])
  assert.deepEqual(went, ['/'])
  // Refused, thrown, or silent: still signed out and still home.
  for (const send of [async () => { throw new Error('offline') }, () => { throw new Error('no fetch') }, () => new Promise(() => {})]) {
    went = []
    const t = store({ pc_vtag_coachkey: j(K) })
    await signOutAndGoHome(t, 'https://w.example.test', send as never, (href) => went.push(href), 20)
    assert.deepEqual([t.names(), went], [[], ['/']])
  }
  // Nobody signed in: nothing asked, home at once.
  went = []
  await signOutAndGoHome(store({}), 'https://w.example.test', async () => { throw new Error('never called') }, (href) => went.push(href))
  assert.deepEqual(went, ['/'])
})

test('the link: only on the home page, only signed in; in the top bar from md, in the phone\'s menu below it; 44 px', () => {
  assert.equal(H.signout, 'Sign out')
  const header = read('./signed-in-header.tsx'), menu = read('./site-menu.tsx'), parts = read('./site-parts.tsx')
  // The top bar: inside the signed-in branch, after the visitor's one button; never in the signed-out branch.
  const inBranch = header.slice(header.indexOf("if (who.phase === 'in') {"), header.indexOf('<a href="/signin" data-header-login'))
  assert.ok(inBranch.includes('{signOut && <SignOutLink'), 'signed in, and only where the page asks for it')
  assert.equal(header.slice(header.indexOf('<a href="/signin" data-header-login')).includes('SignOutLink'), false, 'not shown signed out')
  assert.match(header, /data-header-signout[^>]*className="[^"]*\bmin-h-11\b[^"]*\bmin-w-11\b/, '44 px each way')
  assert.match(header, /<button type="button" data-header-signout/, 'a button: it changes something, it is not a place to go')
  // The phone's menu: under the visitor's one button, the full width and 52 px tall.
  const foot = menu.slice(menu.indexOf('{home ? ('), menu.indexOf(") : who.phase === 'out' ? ("))
  assert.ok(foot.includes('{signOut && <button type="button" data-menu-signout') && foot.includes('BTN_TALL'))
  assert.equal(menu.slice(menu.indexOf(") : who.phase === 'out' ? (")).includes('data-menu-signout'), false)
  // Only the home page passes it: the launch page and the page it took the place of. Every other page's header is as it was.
  assert.ok(parts.includes('<HeaderAccount back={back} signupHref={signupHref} signOut={signOut} />') && parts.includes('<SiteMenu rows={rows} signupHref={signupHref} back={back} signOut={signOut} />'))
  assert.match(read('./launch-page.tsx'), /<SiteHeader signupHref=\{SIGN_UP\} coaches="#for-coaches" prices="#prices" signOut \/>/)
  assert.match(read('./home-page.tsx'), /<SiteHeader signOut \/>/)
  for (const f of ['./role-page.tsx']) assert.equal(/<SiteHeader[^>]*signOut/.test(read(f)), false, f)
  assert.equal(/<SiteHeader back=\{back\}[^>]*signOut/.test(parts), false, 'a site page\'s own header: no Sign out')
})
