'use client'

import { ROLE_EVENT } from './phone'

// For players' Sign up free (WS2, Kevin 13 Dec 2026): to the hero's sign-up card with "I'm a player" picked, as the
// players' price card does on a phone (launch-prices.tsx). The words and the address are the copy file's.
export default function PlayerSignUp({ href, label, className }: { href: string; label: string; className: string }) {
  return (
    <a href={href} data-players-signup onClick={() => window.dispatchEvent(new CustomEvent(ROLE_EVENT, { detail: 'player' }))} className={className}>{label}</a>
  )
}
