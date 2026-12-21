'use client'

import { useEffect, useRef, useState } from 'react'
import copy from './_copy/launch.json'
import { withName } from './launch'
import { OPEN_ON, ROLE_EVENT, centreLeft, nearestCard } from './phone'
import { BTN_PRIMARY, BTN_SECONDARY } from './ui'

// The price cards (LP2, Kevin 1 Dec 2026: three square cards with 2 px lines, side by side from md, every word and
// price copy, no VAT line). On a phone (SW1, Kevin 4 Dec 2026) they are one row you swipe: CSS scroll-snap and nothing
// else (globals.css .sw-swipe), each card 77% of the screen (280 to 340 px) and snapping to the middle, so the next one
// always peeks in; Players, Coaches, Clubs, opening on Coaches. Three dots under it say which card is in view and go to
// one; they are worked from the scroll position, never from touch events. The row's own bar is hidden and the page
// never scrolls sideways. No line over the row (CW4, Kevin 20 Dec 2026: the peeking card and the dots say it swipes).
// The coaches' card: the later price struck through before the founding price at every width, with the same said in
// words for a screen reader (a strike alone is no cue), and the card's own "After the first 100" line always on the
// same screen as it. On a phone it is the navy card with the copper button; Players and Clubs stay white, and Players
// gets a Sign up free of its own, to the sign-up card with "I'm a player" picked.
const P = copy.prices
type Price = { id: string; name: string; big: string; later?: string; laterSaid?: string; line?: string; small?: string; button?: string; href?: string; phoneButton?: string; phoneHref?: string }
const CARDS = P.cards as Price[]
const kicker = 'text-sm font-bold uppercase tracking-[0.14em]'

// Before the page is drawn, and before React starts: the row opens on Coaches, with no jump and without moving the page
// (the row's own scrollLeft, never scrollIntoView). From md up the row does not scroll and this does nothing.
const OPEN = `(function(){var s=document.currentScript,r=s&&s.previousElementSibling,c=r&&r.children[${OPEN_ON}];if(!c||r.scrollWidth<=r.clientWidth)return;r.scrollLeft=c.offsetLeft-(r.clientWidth-c.offsetWidth)/2})()`

export default function PriceCards() {
  const row = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(OPEN_ON)

  useEffect(() => {
    const r = row.current
    if (!r) return
    const cards = () => Array.from(r.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c.hasAttribute('data-price'))
    const swipes = () => r.scrollWidth > r.clientWidth
    // If the line above did not run (the row drawn by React alone), open on Coaches here.
    if (swipes() && r.scrollLeft === 0) { const c = cards()[OPEN_ON]; if (c) r.scrollLeft = centreLeft(c.offsetLeft, c.offsetWidth, r.clientWidth) }
    let frame = 0
    const read = () => { frame = 0; if (swipes()) setAt(nearestCard(cards().map((c) => ({ left: c.offsetLeft, width: c.offsetWidth })), r.scrollLeft, r.clientWidth)) }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read) }
    read()
    r.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { r.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame) }
  }, [])

  function show(i: number) {
    const r = row.current
    const c = r && (Array.from(r.children)[i] as HTMLElement | undefined)
    if (!r || !c) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    r.scrollTo({ left: centreLeft(c.offsetLeft, c.offsetWidth, r.clientWidth), behavior: calm ? 'auto' : 'smooth' })
  }
  const pick = (role: 'player' | 'coach') => window.dispatchEvent(new CustomEvent(ROLE_EVENT, { detail: role }))

  return (
    <>
      <ul ref={row} data-price-row className="sw-swipe relative mt-6 md:mt-10 md:grid md:gap-6 md:grid-cols-3">
        {CARDS.map((c) => {
          const navy = c.id === 'coaches'   // a phone only: from md up every card is white, as it was
          return (
            <li key={c.id} data-price={c.id} className={`flex flex-col border-2 p-5 sm:p-6 border-lp-line ${navy ? 'max-md:border-navy max-md:bg-navy max-md:text-paper' : ''}`}>
              <h3 className={`${kicker} text-lp-kicker ${navy ? 'max-md:text-copper-light' : ''}`}>{c.name}</h3>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 text-[30px] md:text-4xl font-bold tracking-tight leading-tight">
                {c.later && <s aria-hidden="true" data-price-later className={`text-[22px] md:text-[26px] font-semibold decoration-2 text-lp-muted ${navy ? 'max-md:text-navy-muted' : ''}`}>{c.later}</s>}
                <span className="whitespace-nowrap">{c.big}</span>
                {c.laterSaid && <span data-price-later-said className="sr-only">{c.laterSaid}</span>}
              </p>
              {c.line && <p className="mt-3 text-base leading-relaxed">{c.line}</p>}
              {c.small && <p data-price-small className={`mt-3 text-sm leading-relaxed text-lp-muted ${navy ? 'max-md:text-navy-muted' : ''}`}>{c.small}</p>}
              {c.button && c.href && <div className="mt-auto pt-6"><a href={c.href} data-price-signup className={BTN_PRIMARY}>{c.button}</a></div>}
              {c.phoneButton && c.phoneHref && (
                <div className="mt-auto pt-6 md:hidden"><a href={c.phoneHref} data-price-player onClick={() => pick('player')} className={BTN_SECONDARY}>{c.phoneButton}</a></div>
              )}
            </li>
          )
        })}
      </ul>
      <script dangerouslySetInnerHTML={{ __html: OPEN }} />
      <div data-price-dots className="md:hidden mt-1 flex justify-center">
        {CARDS.map((c, i) => (
          <button key={c.id} type="button" data-price-dot={c.id} aria-label={withName(P.show, c.name)} aria-current={i === at ? 'true' : undefined} onClick={() => show(i)}
            className="inline-flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-lp-kicker">
            <span aria-hidden="true" className={i === at ? 'block h-2 w-5 bg-lp-kicker' : 'block h-2 w-2 bg-lp-muted'} />
          </button>
        ))}
      </div>
    </>
  )
}
