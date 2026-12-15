'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { nearestCard } from './phone'

// A row you swipe on a phone (HP1, Kevin 15 Dec 2026): what the price cards do (launch-prices.tsx, SW1), lifted for
// the launch page's other rows. A native row with CSS scroll-snap and nothing else (globals.css .sw-row), each card
// 88% of the page's column, the next one's edge showing; under it one dot a card, each a 44 px button with the card's
// own name, the current one marked. Which card is in view is worked from the scroll position (phone.ts nearestCard,
// the price row's own sum), never from touch events; a dot scrolls the row itself, at once for less motion. Over it,
// on a phone only, the hint line. From md up the row is a grid, two by two, with no hint and no dots, and none of
// this runs. The cards are the row's own <li> children, drawn by the page. No words here: the hint and the names are
// the copy file's.
export default function SwipeRow({ id, hint, names, children }: { id: string; hint: string; names: string[]; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  const cards = (r: HTMLElement) => Array.from(r.children).filter((c): c is HTMLElement => c instanceof HTMLElement)

  useEffect(() => {
    const r = row.current
    if (!r) return
    const swipes = () => r.scrollWidth > r.clientWidth
    let frame = 0
    const read = () => { frame = 0; if (swipes()) setAt(nearestCard(cards(r).map((c) => ({ left: c.offsetLeft, width: c.offsetWidth })), r.scrollLeft, r.clientWidth)) }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read) }
    read()
    r.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { r.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame) }
  }, [])

  // A card snaps to the row's start: where the first card sits when the row has not moved.
  function show(i: number) {
    const r = row.current
    const all = r ? cards(r) : []
    if (!r || !all[i]) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    r.scrollTo({ left: Math.max(0, all[i].offsetLeft - all[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <>
      <p data-swipe-hint={id} className="md:hidden text-[15px] leading-snug text-lp-muted">{hint}</p>
      <ul ref={row} data-swipe-row={id} className="sw-row relative mt-3 md:mt-0 md:grid md:grid-cols-2 md:gap-4">{children}</ul>
      <div data-swipe-dots={id} className="md:hidden mt-1 flex justify-center">
        {names.map((n, i) => (
          <button key={n} type="button" data-swipe-dot={i} aria-label={n} aria-current={i === at ? 'true' : undefined} onClick={() => show(i)}
            className="inline-flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-lp-kicker">
            <span aria-hidden="true" className={i === at ? 'block h-2 w-5 bg-lp-kicker' : 'block h-2 w-2 bg-lp-muted'} />
          </button>
        ))}
      </div>
    </>
  )
}
