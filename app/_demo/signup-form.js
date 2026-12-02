// The demo build's stand-in for app/_tools/signup-form.js (DM1, Kevin 2 Dec 2026). next.config.ts puts it in that
// module's place when PADELDOC_SITE=demo, so the demo build never ships the real sign-up form: that module is the
// padel-coach-src release's, and it holds production's Worker address (it picks the demo Worker by host at run time,
// as the tool bundles do), which the demo build's own check refuses in anything Next writes. Nothing on the demo draws
// it: / goes to /signin there, every marketing page and /preview/launch go to thepadeldoc.com, and the demo Worker
// refuses sign-up anyway. Same exports as the real module (signup-form.d.ts), drawing nothing.
export default function SignUpForm() {
  return null
}
export function signUpReady() {
  return false
}
