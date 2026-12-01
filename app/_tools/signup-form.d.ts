// The types of signup-form.js, which padel-coach-src's release writes here (LP1, Kevin 30 Nov 2026): its sign-up form
// (src/coach/SignUpForm.jsx), the one the tools' join pages use, built as a module that runs on this site's React.
// Written by hand; the module itself is generated, never edited here.
import type { CSSProperties, ReactElement } from 'react'

export type SignUpKind = 'player' | 'coach' | 'club'
export type SignUpLook = {
  id?: string
  input?: CSSProperties
  label?: CSSProperties
  muted?: CSSProperties
  check?: CSSProperties
  button?: CSSProperties
  buttonOff?: CSSProperties
  link?: CSSProperties
  alert?: CSSProperties
  done?: CSSProperties
  doneTitle?: CSSProperties
  text?: string
  accent?: string
  words?: { send?: string; signin?: string; signinHref?: string }
}
export default function SignUpForm(props: { kind: SignUpKind; onSent?: ((form: unknown) => void) | null; initial?: unknown; look?: SignUpLook | null }): ReactElement
export function signUpReady(form: Record<string, unknown>, info?: unknown): boolean
