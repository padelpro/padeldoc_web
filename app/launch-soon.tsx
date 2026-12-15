'use client'

import { useId, useState } from 'react'
import copy from './_copy/launch.json'
import { soonBody, withName, type SoonTopic } from './launch'
import { WORKER } from './worker-url'

// Coming soon (padel-coach-src specs/launch-1-scope.md): a name's Tell me opens a "Tell me when it's ready" email box.
// The email goes to the Worker with the name it was left for (POST /v1/launch/notify, padel-share-api
// src/mailLists.js), which sends one email to confirm it was them; nothing is kept until that email's link is opened
// (app/launch/confirm). While the Worker's MAIL_LISTS is off, Send answers "Couldn't save that. Try again." and nothing
// is sent or kept anywhere. The box never reads the account: signed in or out, a tap does the same.
const NOTIFY_URL = `${WORKER}/v1/launch/notify`
const S = copy.soon

type Phase = 'idle' | 'open' | 'sending' | 'done' | 'bad' | 'failed'

// LP2 (Kevin 1 Dec 2026): one card per name on the black band, square, a 2 px white border. Its button is filled copper,
// white words (4.56:1); once the Worker has taken the email it says "✓ We'll email you" (a tick and words, never colour
// alone) with "Check your email to confirm." under it. The state is this visit's only: nothing is kept on the device.
// Each look's classes: 'dark' the black band's cards (LP2; no band is black since WS2, kept for a dark band);
// 'light' Perform's sand band and Coming soon's white one (WS2, Kevin 13 Dec 2026): an outlined black Tell me as
// Kevin's canvas has it, the band's own words and lines, light and dark.
type Tone = 'dark' | 'light'
const TONE: Record<Tone, { button: string; done: string; small: string; label: string; input: string; alert: string }> = {
  dark: {
    button: 'inline-flex items-center justify-center min-h-11 px-5 rounded-none border-2 border-copper bg-copper text-base font-bold text-paper hover:bg-copper-dark hover:border-copper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-light disabled:opacity-60',
    done: 'inline-flex items-center gap-2 min-h-11 px-4 border-2 border-paper text-base font-bold text-paper',
    small: 'mt-2 text-sm text-navy-muted',
    label: 'block text-sm font-semibold text-paper',
    input: 'mt-2 block w-full min-h-11 rounded-none border-2 border-paper bg-ink px-3 text-base text-paper placeholder:text-navy-muted focus:outline-2 focus:outline-offset-2 focus:outline-copper-light',
    alert: 'text-paper',
  },
  light: {
    button: 'inline-flex items-center justify-center min-h-12 px-5 rounded-none border-2 border-lp-line bg-transparent text-[17px] font-bold text-lp-text hover:bg-lp-text/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper disabled:opacity-60',
    done: 'inline-flex items-center gap-2 min-h-11 px-4 border-2 border-lp-line text-base font-bold text-lp-text',
    small: 'mt-2 text-sm text-lp-muted',
    label: 'block text-sm font-semibold text-lp-text',
    input: 'mt-2 block w-full max-w-md min-h-11 rounded-none border-2 border-lp-line bg-transparent px-3 text-base text-lp-text placeholder:text-lp-muted focus:outline-2 focus:outline-offset-2 focus:outline-copper',
    alert: 'text-lp-text',
  },
}

function SoonCard({ id, name, line }: { id: SoonTopic; name: string; line: string }) {
  // HP1 (Kevin 15 Dec 2026): a dashed card with grey words says coming soon, as the page's other dashed cards do.
  return (
    <li data-soon-card={id} className="flex flex-col border-2 border-dashed border-lp-muted p-5 sm:p-6 text-lp-muted">
      <h3 className="text-[28px] font-bold leading-[1.1] tracking-tight">{name}</h3>
      <p className="mt-2 text-base leading-relaxed text-lp-muted">{line}</p>
      <div className="mt-auto pt-5"><TellMe id={id} name={name} tone="light" /></div>
    </li>
  )
}

// Tell me, then its email box, then "✓ We'll email you": the same list and the same steps wherever it is (Coming soon's
// cards, Perform's Training).
export function TellMe({ id, name, tone = 'dark' }: { id: SoonTopic; name: string; tone?: Tone }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [email, setEmail] = useState('')
  const [trap, setTrap] = useState('')   // the hidden box people never see: a bot that fills it is told yes and sent nothing
  const boxId = useId()

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const body = soonBody(id, email)
    if (!body) { setPhase('bad'); return }
    setPhase('sending')
    try {
      const res = await fetch(NOTIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, website: trap }), credentials: 'omit' })
      setPhase(res.ok ? 'done' : 'failed')
    } catch { setPhase('failed') }
  }

  const said = phase === 'bad' ? S.bad : phase === 'failed' ? S.failed : ''
  const t = TONE[tone]

  return phase === 'done' ? (
    <div role="status" data-soon-said="done">
      <p className={t.done}>
        <span aria-hidden="true">{S.tick}</span>{S.said}
      </p>
      <p className={t.small}>{S.done}</p>
    </div>
  ) : phase === 'idle' ? (
    <button type="button" data-soon-name={id} onClick={() => setPhase('open')} className={t.button}>{S.open}</button>
  ) : (
    <form id={boxId} onSubmit={send} noValidate data-soon-box={id}>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      <label htmlFor={`${boxId}-email`} className={t.label}>{withName(S.ask, name)}</label>
      <input id={`${boxId}-email`} type="email" inputMode="email" autoComplete="email" required autoFocus value={email} placeholder={S.email}
        onChange={(e) => { setEmail(e.target.value); if (phase !== 'sending') setPhase('open') }}
        aria-invalid={phase === 'bad'} aria-describedby={`${boxId}-note`}
        className={t.input} />
      <button type="submit" disabled={phase === 'sending'} className={`mt-3 ${tone === 'dark' ? 'w-full' : 'w-full max-w-md'} ${t.button}`}>{S.send}</button>
      <p id={`${boxId}-note`} className={t.small}>
        {said ? <span role="alert" data-soon-said={phase} className={t.alert}>{said}</span> : S.note}
      </p>
    </form>
  )
}

export default function ComingSoon() {
  return (
    <ul data-soon className={`grid gap-4 sm:gap-6 ${S.names.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
      {S.names.map((n) => <SoonCard key={n.id} id={n.id as SoonTopic} name={n.name} line={n.line} />)}
    </ul>
  )
}
