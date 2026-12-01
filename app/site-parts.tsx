import { HeaderAccount } from './signed-in-header'
import { IS_DEMO, LAUNCH_HOME, researchHref } from './site'
import researchCopy from './_copy/research.json'
import H from './_copy/header.json'

// The Research link (Kevin 18 Nov 2026): in the top bar and the footer; on the demo build, thepadeldoc.com's.
const research = { href: researchHref(IS_DEMO), label: researchCopy.nav }
// For coaches: the coaches' page, or, while the launch page is the home page (it takes /coaches), its coaches' band.
export const coachesHref = (launchHome: boolean): string => (launchHome ? '/#for-coaches' : '/coaches')

// The top bar on every page (LP1, Kevin 30 Nov 2026; before it the band-coloured bar with the icon, and the home page's
// big one): navy, full width, a copper rule under it. THE PADEL DOC with PADEL in copper, then Tools, For coaches and
// Research, then Log in (outlined) and Sign up free (copper). A phone: the wordmark and Log in only (the links are in
// every page's footer and the launch page itself). Square, 64 px tall, every link and button at least 44 px.
// back: the signed-in visitor's button label on the research pages ("Back to the app").
// signupHref: where Sign up free goes: the sign-up page, or the launch page's own card (#sign-up). coaches: the launch
// page points For coaches at its own band.
export function SiteHeader({ back, signupHref = '/signin#new', coaches = coachesHref(LAUNCH_HOME) }: { back?: string; signupHref?: string; coaches?: string }) {
  const link = 'hidden md:inline-flex items-center justify-center min-h-11 min-w-11 text-[15px] font-semibold text-paper/90 hover:text-paper hover:underline underline-offset-4'
  return (
    <header data-site-header className="bg-navy text-paper border-b-4 border-copper">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center gap-4 lg:gap-7">
        <a href="/" aria-label={H.home} className="inline-flex items-center min-h-11 whitespace-nowrap text-xl sm:text-[22px] font-bold uppercase tracking-tight">
          {H.brand[0]}&nbsp;<span className="text-copper">{H.brand[1]}</span>&nbsp;{H.brand[2]}
        </a>
        <nav aria-label={H.nav} className="contents">
          <a href="/tools" className={link}>{H.tools}</a>
          <a href={coaches} className={link}>{H.coaches}</a>
          <a href={research.href} className={link}>{research.label}</a>
        </nav>
        {/* Log in and Sign up free, or the signed-in visitor's one button (signed-in-header.tsx). */}
        <HeaderAccount back={back} signupHref={signupHref} />
      </div>
    </header>
  )
}

// top: its gap above, as it always was by default; the home page closes it up under the Latest research card.
export function Community({ top = 'mt-12 sm:mt-24' }: { top?: string } = {}) {
  return (
    <section className={`${top} rounded-xl border border-accent/40 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--color-accent)_10%,transparent),color-mix(in_srgb,var(--color-accent)_2%,transparent))] p-8 sm:p-10`}>
      <p className="text-accent font-medium">Research project</p>
      <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">Help build padel-vision</h2>
      <p className="mt-4 max-w-prose text-text/85 leading-relaxed">
        We&rsquo;re teaching a computer to tag padel matches. Tag a match with the free tagger, send us the
        video, and help make auto-tagging work for club players.
      </p>
      <a href="/contribute" className="mt-4 sm:mt-6 inline-flex items-center min-h-11 sm:min-h-0 font-medium text-accent underline underline-offset-4">
        How contributing works
      </a>
    </section>
  )
}

// Footer links: at least 44 px each way at every width (LP1: nothing under 44 px), so a thumb or a pointer finds them.
const link = 'inline-flex items-center justify-center min-h-11 min-w-11 font-semibold'

// The footer on every page but the launch page (which has its own navy one, launch-page.tsx): LP1's new look, a 2 px
// black line over it and a short thick copper rule, the links bold. The links are as they were.
export function Footer() {
  return (
    <footer data-site-footer className="relative mt-12 sm:mt-24 border-t-2 border-ink pt-8 pb-12 flex flex-wrap items-center gap-x-6 gap-y-0 text-sm text-muted">
      <span aria-hidden="true" className="absolute -top-[5px] left-0 h-2 w-16 bg-copper" />
      <span>Free padel tools by Dr Kevin O&rsquo;Brien, padel coach and sport scientist.</span>
      {/* Launch 1: the role pages go to the launch page while it is the home page (site.ts LAUNCH_HOME). */}
      {!LAUNCH_HOME && <>
        <a className={`${link} hover:text-text`} href="/players">Players</a>
        <a className={`${link} hover:text-text`} href="/coaches">Coaches</a>
        <a className={`${link} hover:text-text`} href="/clubs">Clubs</a>
      </>}
      <a className={`${link} hover:text-text`} href="/tools">All tools</a>
      <a className={`${link} hover:text-text`} href={research.href}>{research.label}</a>
      <a className={`${link} hover:text-text`} href="/about">About</a>
      <a className={`${link} hover:text-text`} href="/privacy">Privacy</a>
      <a className={`${link} hover:text-text`} href="/cookies">Cookies</a>
      <a className={`${link} text-accent-2 hover:underline`} href="mailto:hello@padelpro.ie">hello@padelpro.ie</a>
    </footer>
  )
}
