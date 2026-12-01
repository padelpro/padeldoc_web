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
function SoonCard({ id, name, line }: { id: SoonTopic; name: string; line: string }) {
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
  const button = 'inline-flex items-center justify-center min-h-11 px-5 rounded-none border-2 border-copper bg-copper text-base font-bold text-paper hover:bg-copper-dark hover:border-copper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-light disabled:opacity-60'

  return (
    <li data-soon-card={id} className="flex flex-col border-2 border-paper p-5 sm:p-6">
      <h3 className="text-2xl font-bold tracking-tight">{name}</h3>
      <p className="mt-2 text-base leading-relaxed text-paper">{line}</p>
      <div className="mt-auto pt-5">
        {phase === 'done' ? (
          <div role="status" data-soon-said="done">
            <p className="inline-flex items-center gap-2 min-h-11 px-4 border-2 border-paper text-base font-bold text-paper">
              <span aria-hidden="true">{S.tick}</span>{S.said}
            </p>
            <p className="mt-2 text-sm text-navy-muted">{S.done}</p>
          </div>
        ) : phase === 'idle' ? (
          <button type="button" data-soon-name={id} onClick={() => setPhase('open')} className={button}>{S.open}</button>
        ) : (
          <form id={boxId} onSubmit={send} noValidate data-soon-box={id}>
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
            <label htmlFor={`${boxId}-email`} className="block text-sm font-semibold text-paper">{withName(S.ask, name)}</label>
            <input id={`${boxId}-email`} type="email" inputMode="email" autoComplete="email" required autoFocus value={email} placeholder={S.email}
              onChange={(e) => { setEmail(e.target.value); if (phase !== 'sending') setPhase('open') }}
              aria-invalid={phase === 'bad'} aria-describedby={`${boxId}-note`}
              className="mt-2 block w-full min-h-11 rounded-none border-2 border-paper bg-ink px-3 text-base text-paper placeholder:text-navy-muted focus:outline-2 focus:outline-offset-2 focus:outline-copper-light" />
            <button type="submit" disabled={phase === 'sending'} className={`mt-3 w-full ${button}`}>{S.send}</button>
            <p id={`${boxId}-note`} className="mt-2 text-sm text-navy-muted">
              {said ? <span role="alert" data-soon-said={phase} className="text-paper">{said}</span> : S.note}
            </p>
          </form>
        )}
      </div>
    </li>
  )
}

export default function ComingSoon() {
  return (
    <ul data-soon className="grid gap-4 sm:gap-6 md:grid-cols-3">
      {S.names.map((n) => <SoonCard key={n.id} id={n.id as SoonTopic} name={n.name} line={n.line} />)}
    </ul>
  )
}
