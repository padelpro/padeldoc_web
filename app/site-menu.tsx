'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useWho, useSignOut } from './signed-in-header'
import { HOME } from './signed-in'
import { MD, MENU_EVENT, trapStep, clickShutsMenu, type MenuRow } from './phone'
import { BTN_PRIMARY, BTN_SECONDARY, BTN_TALL } from './ui'
import H from './_copy/header.json'

// The header on a phone (SW1, Kevin 4 Dec 2026; below md, the header's own links start there): one 44 px menu button
// after the wordmark, and the menu it opens, over the whole screen under the header. White (the dark panel with light
// words where the page is dark: the launch page on a device set to dark, a research page in the tools' dark).
// Four rows, each 64 px or more with a hairline under it and a chevron: Tools, For coaches, Prices, Research, each to
// where the desktop header's link of that name goes. At the bottom, above the phone's own bar: Sign up free and Log in,
// or the signed-in visitor's name and one button (as the desktop header's), then one small line.
// Open: the page behind neither scrolls nor takes focus (inert), focus is in the menu and Tab stays there, Esc and the
// button (now Close menu) shut it and give the button focus back; a row shuts it too; so does a window widened past md.
// DP1b (Kevin 12 Dec 2026): so does a click or tap outside it: on the header beside the button, or on the menu's own
// blank space (it covers the rest of the screen), never on a row, a button or its words (phone.ts clickShutsMenu). A
// click, not the press, so a finger that starts a scroll on the blank space does not shut it.
// It opens as the tools' menus do (MO1b, Kevin 11 Dec 2026; app/_tools/site-motion.css): it grows from the button's
// corner, top right, scale .85 to 1 with a fade, 200 ms on the one curve, and shuts at once (globals.css .sw-menu).
// None of it for anyone who asked for less motion. Its rows and buttons have the tools' press.
// rows: phone.ts menuRows. signupHref and back: as HeaderAccount's.
const ID = 'site-menu'
const STOPS = 'a[href], button:not([disabled])'

const Bars = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
)
const Cross = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
)
const Chevron = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="shrink-0 text-muted">
    <path d="M9 5l7 7-7 7" />
  </svg>
)

// signOut (the home page only; TW8, Kevin 6 Dec 2026): Sign out under the signed-in visitor's one button.
export function SiteMenu({ rows, signupHref = '/signin#new', back, signOut = false }: { rows: MenuRow[]; signupHref?: string; back?: string; signOut?: boolean }) {
  const who = useWho()
  const leaving = useSignOut()
  const [open, setOpen] = useState(false)
  const [top, setTop] = useState(68)   // the header's foot: 64 px and its 4 px copper rule; measured on every open
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // refocus: back to the menu button (Esc, the button itself). A row goes somewhere, so focus goes with it.
  const close = useCallback((refocus: boolean) => {
    setOpen(false)
    if (refocus) button.current?.focus()
  }, [])

  function toggle() {
    if (open) { close(true); return }
    const header = button.current?.closest('header')
    if (header) setTop(Math.max(0, Math.round(header.getBoundingClientRect().bottom)))
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    const header = button.current?.closest('header')
    const behind = header?.parentElement ? Array.from(header.parentElement.children).filter((el) => el !== header && !el.hasAttribute('inert')) : []
    behind.forEach((el) => el.setAttribute('inert', ''))
    window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: true }))
    panel.current?.querySelector<HTMLElement>(STOPS)?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return }
      if (e.key !== 'Tab' || !button.current || !panel.current) return
      const stops = [button.current, ...Array.from(panel.current.querySelectorAll<HTMLElement>(STOPS))]
      const next = trapStep(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)
      if (next != null) { e.preventDefault(); stops[next].focus() }
    }
    document.addEventListener('keydown', onKey)
    const onClick = (e: MouseEvent) => {
      const t = e.target instanceof Element ? e.target : null
      if (!t || !panel.current) return
      const inPanel = panel.current.contains(t)
      if (clickShutsMenu({ inPanel, onButton: !!button.current?.contains(t), onControl: inPanel && !!t.closest('a, button, p') })) close(true)
    }
    document.addEventListener('click', onClick, true)
    const wide = window.matchMedia(`(min-width: ${MD}px)`)
    const onWide = () => { if (wide.matches) close(false) }
    wide.addEventListener('change', onWide)
    return () => {
      root.style.overflow = overflow
      behind.forEach((el) => el.removeAttribute('inert'))
      window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: false }))
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick, true)
      wide.removeEventListener('change', onWide)
    }
  }, [open, close])

  const home = who.phase === 'in' ? HOME[who.role] : null
  return (
    <>
      <button ref={button} type="button" data-menu-button aria-label={open ? H.close : H.menu} aria-expanded={open} aria-controls={ID} onClick={toggle}
        className="md:hidden ml-auto -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center text-paper hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper">
        {open ? <Cross /> : <Bars />}
      </button>
      <div id={ID} ref={panel} data-site-menu data-open={open} data-pop={open ? 'tr' : undefined} style={{ top }}
        className="sw-menu md:hidden fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-panel text-text">
        <nav aria-label={H.menu}>
          <ul>
            {rows.map((r) => (
              <li key={r.id} className="border-b border-edge">
                <a href={r.href} data-menu-row={r.id} onClick={() => close(false)}
                  className="pd-press flex min-h-16 items-center justify-between gap-4 px-5 text-xl font-semibold hover:bg-ink/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current">
                  {r.label}<Chevron />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div data-menu-foot className="mt-auto grid gap-3 px-4 pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {home ? (
            <>
              {who.phase === 'in' && who.name && <p data-menu-name className="text-center text-[15px] font-semibold">{who.name}</p>}
              <a href={home.href} data-menu-home className={`${BTN_PRIMARY} ${BTN_TALL}`}>{back || home.label}</a>
              {signOut && <button type="button" data-menu-signout disabled={leaving.busy} onClick={leaving.out} className={`${BTN_SECONDARY} ${BTN_TALL} disabled:opacity-60`}>{H.signout}</button>}
            </>
          ) : who.phase === 'out' ? (
            <>
              <a href={signupHref} data-menu-signup onClick={() => close(false)} className={`${BTN_PRIMARY} ${BTN_TALL}`}>{H.signup}</a>
              <a href="/signin" data-menu-login className={`${BTN_SECONDARY} ${BTN_TALL}`}>{H.login}</a>
            </>
          ) : null}
          <p data-menu-built className="text-center text-[13px] leading-snug text-muted">{H.built}</p>
        </div>
      </div>
    </>
  )
}
