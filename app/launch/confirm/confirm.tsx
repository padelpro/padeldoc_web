'use client'

import { useEffect, useState } from 'react'
import copy from '../../_copy/launch.json'
import H from '../../_copy/header.json'
import { confirmSaid, tokenOf } from '../../launch'
import { WORKER } from '../../worker-url'
import { BTN_PRIMARY, BTN_SECONDARY } from '../../ui'

// The page a "Tell me when it's ready" confirm email opens (padel-coach-src specs/launch-1-scope.md, stage 3). The
// link carries a signed token; this page POSTS it to the Worker once it has loaded, so a mail scanner that only fetches
// the link confirms nothing. One line says what happened.
//
// LC1 (Kevin 2 Dec 2026): the /signin look (padel-coach-src src/coach/SitePage.jsx). A navy page to its edges, the
// wordmark header with its copper rule, then the white card with a 6 px copper top: the one line, and a copper "Back to
// The Padel Doc" to /. Every state in the same card: one moment, done (a second tap of the same link is done again: the
// Worker answers it the same), open already, run out, and couldn't save (with Try again). The navy and the white card
// are the same in light and dark, as on /signin. Words in _copy/launch.json "confirm".
type Phase = 'working' | 'done' | 'open' | 'expired' | 'failed'

export default function Confirm() {
  const C = copy.confirm
  const [phase, setPhase] = useState<Phase>('working')
  const [name, setName] = useState('')
  const [again, setAgain] = useState(0)

  useEffect(() => {
    const token = tokenOf(window.location.search)
    if (!token) { setPhase('expired'); return }
    let live = true
    setPhase('working')
    fetch(`${WORKER}/v1/launch/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }), credentials: 'omit' })
      .then(async (res) => {
        const data = await res.json().catch(() => null)
        if (!live) return
        if (res.ok && data && typeof data.name === 'string') { setName(data.name); setPhase(data.open ? 'open' : 'done') }
        else setPhase(res.status === 400 ? 'expired' : 'failed')
      })
      .catch(() => { if (live) setPhase('failed') })
    return () => { live = false }
  }, [again])

  // The page is navy to its very edges (an overscroll shows navy, not the site's light page), as /signin.
  useEffect(() => {
    const el = document.documentElement, body = document.body
    const was = [el.style.background, body.style.background]
    el.style.background = 'var(--color-navy)'; body.style.background = 'var(--color-navy)'
    return () => { el.style.background = was[0]; body.style.background = was[1] }
  }, [])

  return (
    <div data-confirm={phase} className="min-h-screen flex flex-col bg-navy text-paper">
      <header className="bg-navy border-b-4 border-copper">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center">
          <a href="/" aria-label={H.home} className="inline-flex items-center min-h-11 whitespace-nowrap text-[22px] font-bold uppercase tracking-tight text-paper">
            {H.brand[0]}&nbsp;<span className="text-copper-light">{H.brand[1]}</span>&nbsp;{H.brand[2]}
          </a>
        </div>
      </header>
      <div className="flex-1 w-full max-w-[520px] mx-auto px-4 pt-10 sm:pt-16 pb-14">
        <section data-confirm-card className="[color-scheme:light] bg-paper text-ink border-t-[6px] border-copper px-5 pt-6 pb-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)]">
          <p role={phase === 'failed' || phase === 'expired' ? 'alert' : 'status'} aria-live="polite"
            className="text-[22px] sm:text-2xl font-bold leading-snug tracking-tight text-balance">{confirmSaid(phase, name, C)}</p>
          <div className="mt-6 grid gap-3">
            {phase === 'failed' && (
              <button type="button" onClick={() => setAgain((n) => n + 1)} className={`w-full ${BTN_SECONDARY} text-ink`}>{C.again}</button>
            )}
            <a href="/" data-confirm-home className={`w-full ${BTN_PRIMARY}`}>{C.home}</a>
          </div>
        </section>
      </div>
    </div>
  )
}
