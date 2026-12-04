'use client'

import { useEffect, useState } from 'react'
import { useWho } from './signed-in-header'
import copy from './_copy/launch.json'
import { MENU_EVENT, isField, stickyShown } from './phone'
import { BTN_PRIMARY, BTN_TALL } from './ui'

// The sticky "Sign up free" (SW1, Kevin 4 Dec 2026): on a phone, a white bar fixed to the bottom of the launch page with
// a hairline on top and a soft shadow: the shared copper button, 52 px, the full width inside 16 px, and one small line.
// It goes where the header's Sign up free goes (href). Its bottom padding takes in the phone's own bar.
// Hidden (phone.ts stickyShown) for someone signed in, while a sign-up card is on screen (the hero's or the closing
// band's: never two sign-up buttons in view), under the open menu, and while a box you type in has focus (the keyboard
// is up). Drawn hidden, so it never flashes before the page knows. A 150 ms fade (globals.css .sw-fade), none for
// anyone who asked for less motion; hidden, it takes no tap and no focus.
// The navy strip before it is the page's bottom padding: as tall as the bar, under the footer and in its colour, so the
// bar never covers the footer's last line.
const S = copy.sticky

export default function StickySignUp({ href }: { href: string }) {
  const who = useWho()
  const [cardInView, setCard] = useState(true)   // until the page has looked
  const [menuOpen, setMenu] = useState(false)
  const [fieldFocused, setField] = useState(false)

  useEffect(() => {
    const seen = new Map<Element, boolean>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting)
      setCard(Array.from(seen.values()).some(Boolean))
    })
    document.querySelectorAll('[data-signup-card]').forEach((c) => io.observe(c))
    const onMenu = (e: Event) => setMenu(!!(e as CustomEvent).detail)
    const onIn = (e: FocusEvent) => { const t = e.target as HTMLElement | null; setField(!!t && isField(t.tagName, t.getAttribute('type'), t.isContentEditable)) }
    const onOut = () => setField(false)   // the next box's focusin follows at once
    window.addEventListener(MENU_EVENT, onMenu)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => { io.disconnect(); window.removeEventListener(MENU_EVENT, onMenu); document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut) }
  }, [])

  if (who.phase === 'in') return null
  const show = stickyShown({ signedIn: who.phase !== 'out', cardInView, menuOpen, fieldFocused })
  return (
    <>
      <div aria-hidden="true" data-sticky-space className="md:hidden bg-navy h-[calc(6.5rem+env(safe-area-inset-bottom))]" />
      <div data-sticky-signup data-open={show}
        className="sw-fade md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-lp-band text-lp-text px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.3)]">
        <a href={href} data-sticky-button className={`${BTN_PRIMARY} ${BTN_TALL}`}>{S.button}</a>
        <p className="mt-1.5 text-center text-[13px] leading-snug text-lp-muted">{S.line}</p>
      </div>
    </>
  )
}
