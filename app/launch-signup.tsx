'use client'

import { useEffect, useState } from 'react'
import SignUpForm, { type SignUpLook } from './_tools/signup-form'
import copy from './_copy/launch.json'
import { ROLE_EVENT } from './phone'

// The launch page's sign-up card (LP1, Kevin 30 Nov 2026): white, a copper top edge, "Sign up free", the player or coach
// switch, then THE sign-up form: padel-coach-src's SignUpForm (src/coach/SignUpForm.jsx, the tools' join pages' own),
// built into _tools/signup-form.js by its release. Its rules are all its own: the 18 tick, Turnstile when the Worker
// gives a key, the honest refusals (the email that failed, the day's limits), Plausible's signup_sent with the role,
// the remembered role for signup_confirmed, and the closed line while SIGNUP is off. This file only gives it the site's
// look (look below) and the card's words; it holds no second form.
// id: the card's anchor (the header's Sign up free goes to #sign-up); the page has two cards, so each its own.
const C = copy.card
type Role = 'player' | 'coach'

// The site's look for the form: square, 2 px black borders, copper button, theme tokens only (globals.css). The card
// stays white in dark mode too, so these are the card's own colours, never the band's.
const look = (id: string): SignUpLook => ({
  id: `-${id}`,
  input: { width: '100%', boxSizing: 'border-box', background: 'var(--color-paper)', color: 'var(--color-ink)', border: '2px solid var(--color-ink)', borderRadius: 0,
    padding: '0 12px', minHeight: 48, fontSize: 16, fontFamily: 'inherit' },
  label: { display: 'block', fontSize: 12, letterSpacing: '.1em', fontWeight: 700, color: 'var(--color-ink)', textTransform: 'uppercase', margin: '14px 0 6px' },
  muted: { color: 'var(--color-card-muted)', fontSize: 13, lineHeight: 1.5 },
  check: { width: 22, height: 22, margin: 0, flex: '0 0 auto', accentColor: 'var(--color-copper)' },
  button: { width: '100%', minHeight: 52, background: 'var(--color-copper)', color: 'var(--color-paper)', border: '2px solid var(--color-copper)', borderRadius: 0,
    fontSize: 18, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' },
  buttonOff: { opacity: 0.55, cursor: 'not-allowed' },
  link: { color: 'var(--color-ink)', fontSize: 14, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3, minHeight: 44, display: 'inline-flex',
    alignItems: 'center', justifySelf: 'center' },
  alert: { color: 'var(--color-error)', fontSize: 14, fontWeight: 600, marginTop: 10 },
  done: { background: 'var(--color-paper)', color: 'var(--color-ink)', border: '2px solid var(--color-ink)', padding: 14, marginTop: 14 },
  doneTitle: { fontWeight: 700, fontSize: 18, color: 'var(--color-ink)' },
  text: 'var(--color-ink)',
  accent: 'var(--color-copper)',
  words: { send: C.send, signin: C.signin, signinHref: C.signinHref },
})

export default function SignUpCard({ id }: { id: string }) {
  const [role, setRole] = useState<Role>('player')
  // SW1: the players' price card's Sign up free comes here with "I'm a player" picked, whatever was picked before.
  useEffect(() => {
    const onRole = (e: Event) => { const r = (e as CustomEvent).detail; if (r === 'player' || r === 'coach') setRole(r) }
    window.addEventListener(ROLE_EVENT, onRole)
    return () => window.removeEventListener(ROLE_EVENT, onRole)
  }, [])
  const tab = (r: Role) => `min-h-12 px-2 text-base font-bold ${role === r ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-ink/5'}`
  return (
    <section id={id} data-signup-card={id} aria-labelledby={`${id}-title`} style={{ colorScheme: 'light' }}
      className="w-full bg-paper text-ink border-t-[6px] border-copper p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] scroll-mt-24">
      <h2 id={`${id}-title`} className="text-[28px] sm:text-3xl font-bold tracking-tight leading-tight">{C.title}</h2>
      <p className="mt-1 text-base text-card-muted">{C.sub}</p>
      <div role="group" aria-label={C.switch} className="mt-5 grid grid-cols-2 border-2 border-ink">
        {(['player', 'coach'] as const).map((r) => (
          <button key={r} type="button" data-signup-role={r} aria-pressed={role === r} onClick={() => setRole(r)} className={tab(r)}>{C[r]}</button>
        ))}
      </div>
      <SignUpForm kind={role} look={look(id)} />
    </section>
  )
}
