import { HeaderAccount } from './signed-in-header'
import { SiteMenu } from './site-menu'
import { menuRows, pricesHref } from './phone'
import { IS_DEMO, LAUNCH_HOME, MAIN_SITE, researchHref } from './site'
import researchCopy from './_copy/research.json'
import H from './_copy/header.json'
import launchCopy from './_copy/launch.json'
import { CARD, KICKER, LINK_TAP } from './ui'

// The Research link (Kevin 18 Nov 2026): in the top bar and the footer; on the demo build, thepadeldoc.com's.
const research = { href: researchHref(IS_DEMO), label: researchCopy.nav }
// For coaches: the coaches' page, or, while the launch page is the home page (it takes /coaches), its coaches' band.
export const coachesHref = (launchHome: boolean): string => (launchHome ? '/#for-coaches' : '/coaches')

// The top bar on every page (LP1, Kevin 30 Nov 2026; before it the band-coloured bar with the icon, and the home page's
// big one): navy, full width, a copper rule under it. THE PADEL DOC with PADEL in copper, then Tools, For coaches and
// Research, then Log in (outlined) and Sign up free (copper). Square, 64 px tall, every link and button at least 44 px.
// A phone (SW1, Kevin 4 Dec 2026; before it the wordmark and Log in): the wordmark and one menu button, which opens
// the full-screen menu (site-menu.tsx): Tools, For coaches, Prices and Research, then Sign up free and Log in. The
// header's height, colours and copper rule are the same at every width.
// back: the signed-in visitor's button label on the research pages ("Back to the app").
// signupHref: where Sign up free goes: the sign-up page, or the launch page's own card (#sign-up). coaches: the launch
// page points For coaches at its own band. prices (the menu's row): the launch page's own band, or the home page's.
// signOut (the home page only; TW8, Kevin 6 Dec 2026): a signed-in visitor gets a plain Sign out after their one button
// (in the phone's menu, under it). No other page asks for it.
export function SiteHeader({ back, signupHref = '/signin#new', coaches = coachesHref(LAUNCH_HOME), prices = pricesHref(LAUNCH_HOME, IS_DEMO, MAIN_SITE), signOut = false }:
  { back?: string; signupHref?: string; coaches?: string; prices?: string; signOut?: boolean }) {
  const link = 'hidden md:inline-flex items-center justify-center min-h-11 min-w-11 text-[15px] font-semibold text-paper/90 hover:text-paper hover:underline underline-offset-4'
  const rows = menuRows({ tools: H.tools, coaches: H.coaches, prices: H.prices, research: research.label }, { coaches, prices, research: research.href })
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
        <HeaderAccount back={back} signupHref={signupHref} signOut={signOut} />
        {/* A phone: the menu button, and the menu it opens. */}
        <SiteMenu rows={rows} signupHref={signupHref} back={back} signOut={signOut} />
      </div>
    </header>
  )
}

// A site page's frame (SP1): the header, the page, and the one footer, which sits at the bottom of the window on a short
// page (no navy band halfway up a screen with white under it).
export function SitePage({ back, children }: { back?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader back={back} />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  )
}

// A page's title in the new look (SP1, Kevin 2 Dec 2026): the small caps line over it if there is one, the big bold
// heading, and a short copper bar under it (as on /signin and the launch page).
export function PageTitle({ kicker, children, size = 'text-4xl sm:text-5xl' }: { kicker?: React.ReactNode; children: React.ReactNode; size?: string }) {
  return (
    <>
      {kicker && <p className={`mb-3 ${KICKER}`}>{kicker}</p>}
      <h1 className={`${size} font-bold tracking-tight leading-[1.05] text-balance`}>{children}</h1>
      <span aria-hidden="true" data-title-rule className="mt-5 block h-1.5 w-20 bg-copper" />
    </>
  )
}

// top: its gap above, as it always was by default; the home page closes it up under the Latest research card.
export function Community({ top = 'mt-12 sm:mt-24' }: { top?: string } = {}) {
  return (
    <section className={`${top} ${CARD} p-8 sm:p-10`}>
      <p className={KICKER}>Research project</p>
      <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">Help build padel-vision</h2>
      <p className="mt-4 max-w-prose text-text/85 leading-relaxed">
        We&rsquo;re teaching a computer to tag padel matches. Tag a match with the free tagger, send us the
        video, and help make auto-tagging work for club players.
      </p>
      <a href="/contribute" className={`mt-4 sm:mt-6 ${LINK_TAP}`}>
        How contributing works
      </a>
    </section>
  )
}

// Footer links: at least 44 px each way at every width (LP1: nothing under 44 px), so a thumb or a pointer finds them.
const link = 'inline-flex items-center justify-center min-h-11 min-w-11 font-semibold hover:text-paper hover:underline underline-offset-4'
type FooterLink = { name: string; href: string; hidden?: boolean }

// The one footer, on every page (SP1, Kevin 2 Dec 2026; before it the launch page had its own navy footer and every
// other page this one with a black line): the launch footer's look, navy with navy-muted words (9.0:1), the same in
// light and dark. The free tools on one side (the launch copy's four and All tools: on a phone the header has no Tools
// link); then Research, About, Privacy, Cookies and the email. Terms stays out while launch.json marks it hidden (until
// its page exists); Players, Coaches and Clubs only while the launch page is not the home page. The credit line as it was.
// top: the gap above it (none on the launch page, whose last band is navy too).
export function Footer({ top = 'mt-16 sm:mt-24' }: { top?: string } = {}) {
  const shown = (l: FooterLink) => !l.hidden
  const legal = (launchCopy.footer.legal as FooterLink[]).filter(shown)
  return (
    <footer data-site-footer className={`${top} bg-navy text-navy-muted border-t border-paper/15`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 py-6 text-sm">
        <div className="sm:flex sm:items-start sm:justify-between sm:gap-6">
          <nav aria-label={launchCopy.footer.tools} className="flex flex-wrap items-center gap-x-6">
            {(launchCopy.footer.links as FooterLink[]).filter(shown).map((l) => <a key={l.href} href={l.href} className={link}>{l.name}</a>)}
            <a href="/tools" className={link}>All tools</a>
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 sm:justify-end">
            {/* Launch 1: the role pages go to the launch page while it is the home page (site.ts LAUNCH_HOME). */}
            {!LAUNCH_HOME && <>
              <a className={link} href="/players">Players</a>
              <a className={link} href="/coaches">Coaches</a>
              <a className={link} href="/clubs">Clubs</a>
            </>}
            <a className={link} href={research.href}>{research.label}</a>
            <a className={link} href="/about">About</a>
            {legal.map((l) => <a key={l.href} className={link} href={l.href}>{l.name}</a>)}
            <a className={link} href="/cookies">Cookies</a>
            <a className={link} href="mailto:hello@padelpro.ie">hello@padelpro.ie</a>
          </div>
        </div>
        <p data-footer-credit className="mt-3 sm:mt-2 leading-snug">Free padel tools by Dr Kevin O&rsquo;Brien, padel coach and sport scientist.</p>
      </div>
    </footer>
  )
}
