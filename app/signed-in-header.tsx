'use client'

import { useEffect, useState } from 'react'
import { storedKey, roleOf, firstName, HOME, type Role } from './signed-in'
import { wasRefused, noteRefusal } from './refused'
import { signOutAndGoHome } from './sign-out'
import { WORKER } from './worker-url'
import { BTN_PRIMARY, BTN_ON_NAVY } from './ui'
import H from './_copy/header.json'

// GET /v1/me on the padel-share Worker, as the tools call it (X-Coach-Key). The same literal base as usage-counter.tsx.
const ME_URL = `${WORKER}/v1/me`
const TIMEOUT_MS = 6000

export type Who = { phase: 'out' } | { phase: 'checking' } | { phase: 'in'; role: Role; name: string }

// One read per page load.
let pending: Promise<Who> | null = null
function whoIsIn(): Promise<Who> {
  if (pending) return pending
  pending = (async (): Promise<Who> => {
    const found = storedKey((n) => window.localStorage.getItem(n))
    // A key the Worker has refused isn't sent again on every page (refused.ts, Kevin 22 Dec 2026).
    if (!found || wasRefused(window.localStorage, found.key)) return { phase: 'out' }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(ME_URL, { headers: { 'X-Coach-Key': found.key }, signal: controller.signal })
      if (res.status === 403) noteRefusal(window.localStorage, found.key, 403, await res.json().catch(() => null))
      if (!res.ok) return { phase: 'out' }   // a refused key, or the Worker down: the visitor's links, as before
      const me: unknown = await res.json()
      const role = roleOf(me, found.slot)
      return role ? { phase: 'in', role, name: firstName(me) } : { phase: 'out' }
    } catch {
      return { phase: 'out' }
    } finally {
      clearTimeout(timer)
    }
  })()
  return pending
}

// Rendered on the server as a visitor (no key there); on this device, a stored key hides Log in until /v1/me says
// whose it is, then shows their one button. No key: nothing changes. The phone's menu and the launch page's sticky bar
// read it too (SW1): whoIsIn is one read however many ask.
export function useWho(): Who {
  const [who, setWho] = useState<Who>({ phase: 'out' })
  useEffect(() => {
    let live = true
    let has = false
    try { has = !!storedKey((n) => window.localStorage.getItem(n)) } catch { has = false }
    if (!has) return
    setWho({ phase: 'checking' })
    void whoIsIn().then((w) => { if (live) setWho(w) })
    return () => { live = false }
  }, [])
  return who
}

// Sign out, from the home page (TW8, Kevin 6 Dec 2026): the same sign-out as the tools' menu (sign-out.ts), then the
// signed-out home page. Once pressed it cannot be pressed again; storage is clear at once, so even a closed tab is out.
export function useSignOut(): { busy: boolean; out: () => void } {
  const [busy, setBusy] = useState(false)
  const out = () => {
    if (busy) return
    setBusy(true)
    void signOutAndGoHome(window.localStorage, WORKER, (url, init) => fetch(url, init), (href) => window.location.assign(href))
  }
  return { busy, out }
}
// In the top bar: plain words on the navy, underlined on hover as the bar's own links, 44 px each way.
function SignOutLink() {
  const { busy, out } = useSignOut()
  return (
    <button type="button" data-header-signout disabled={busy} onClick={out}
      className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-[15px] font-semibold text-paper/90 hover:text-paper hover:underline underline-offset-4 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper">
      {H.signout}
    </button>
  )
}

// The top bar's right side (LP1, Kevin 30 Nov 2026: the new look on navy): Log in, outlined in white, and Sign up free,
// copper. Signed in: the visitor's first name and their one button (the home page's
// "Signed in as" line went, Kevin 2 Nov 2026).
// back (the research pages, Kevin 23 Nov 2026): the signed-in visitor's one button says it, "Back to the app".
// signupHref: the sign-up page, or the launch page's own card.
// SW1 (Kevin 4 Dec 2026): from md up only, exactly as it was (md:contents: its buttons sit in the header's own row). On
// a phone the header is the wordmark and the menu button, and all of this is in the menu (site-menu.tsx).
// signOut (the home page only; TW8, Kevin 6 Dec 2026): a plain Sign out after the signed-in visitor's one button.
export function HeaderAccount({ back, signupHref = '/signin#new', signOut = false }: { back?: string; signupHref?: string; signOut?: boolean }) {
  const who = useWho()
  if (who.phase === 'checking') return <span className="ml-auto" />
  if (who.phase === 'in') {
    const home = HOME[who.role]
    return (
      <span data-header-account className="hidden md:contents">
        {who.name && <span className="ml-auto hidden sm:inline text-[15px] font-semibold">{who.name}</span>}
        <a href={home.href} className={`${who.name ? 'ml-auto sm:ml-0 ' : 'ml-auto '}${BTN_PRIMARY}`}>{back || home.label}</a>
        {signOut && <SignOutLink />}
      </span>
    )
  }
  return (
    <span data-header-account className="hidden md:contents">
      <a href="/signin" data-header-login className={`ml-auto ${BTN_ON_NAVY}`}>{H.login}</a>
      <span className="hidden sm:inline-flex"><a href={signupHref} data-header-signup className={BTN_PRIMARY}>{H.signup}</a></span>
    </span>
  )
}
