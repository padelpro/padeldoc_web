import copy from './_copy/launch.json'
import { headlineOf } from './launch'
import ComingSoon from './launch-soon'
import PriceCards from './launch-prices'
import SignUpCard from './launch-signup'
import StickySignUp from './launch-sticky'
import { Footer, SiteHeader } from './site-parts'

// The launch landing page (padel-coach-src specs/launch-1-scope.md, Kevin 13 Nov 2026; the new look LP1, Kevin 30 Nov
// 2026, option C: strong colour, sharp lines, a big photo with the sign-up card on it). Its main goal is sign-up.
// Top to bottom: the shared navy header; the credit (a slim strip, LP2); the hero (the photo, the headline, the line,
// the sign-up card); During the match (white); Afterwards (navy); Analyser (white); For coaches (copper); Coming soon
// (black, three cards, LP2); Prices (white, three cards, LP2); Ready when you are (navy, the same card); the footer.
// Every word is in _copy/launch.json.
// A phone (SW1, Kevin 4 Dec 2026): the header's menu button and full-screen menu (site-menu.tsx), the price cards as one
// row you swipe with what coaches get under it, and a sticky Sign up free at the bottom of the screen.
//
// Light and dark: [data-launch] on the page; on a device set to dark the white bands go to the dark panel with light
// words (globals.css --lp-*); the photo, the navy, copper and black bands and the white card stay as they are.
const S = copy.sections
type Shot = { src: string; width: number; height: number; alt: string; phone?: boolean; watch?: boolean }
type Band = 'white' | 'navy' | 'copper'
const GET = copy.prices.get
// Where Sign up free goes on this page, from the header, the phone's menu and the sticky bar: the hero's sign-up card.
const SIGN_UP = '#sign-up'

// Each band's colours: its ground and words, the small caps line over the heading, the rule under it, the frames.
const BAND: Record<Band, { ground: string; kicker: string; rule: string; frame: string; line: string }> = {
  white: { ground: 'bg-lp-band text-lp-text', kicker: 'text-lp-kicker', rule: 'bg-copper', frame: 'border-lp-line', line: 'text-lp-text' },
  navy: { ground: 'bg-navy text-paper', kicker: 'text-copper-light', rule: 'bg-copper', frame: 'border-paper', line: 'text-paper' },
  copper: { ground: 'bg-copper text-paper', kicker: 'text-paper', rule: 'bg-ink', frame: 'border-ink', line: 'text-paper' },
}
const kicker = 'text-sm font-bold uppercase tracking-[0.14em]'
const h2Text = 'text-[34px] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance'
const h2 = `mt-3 ${h2Text}`
const rule = 'mt-5 block h-1.5 w-20'

// The pictures: a desktop screen in a square 2 px frame; a phone in a plain phone outline; the watch face in a square
// frame. Lazy (none is above the fold), with their own sizes so nothing jumps while they load.
function Picture({ shot, frame }: { shot: Shot; frame: string }) {
  if (shot.phone) return (
    <div data-shot="phone" className={`w-[176px] sm:w-[240px] shrink-0 rounded-[30px] sm:rounded-[34px] border-2 ${frame} p-1.5 sm:p-2`}>
      <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" className="block w-full h-auto rounded-[23px] sm:rounded-[26px]" />
    </div>
  )
  if (shot.watch) return (
    <div data-shot="watch" className={`w-[120px] sm:w-[180px] shrink-0 border-2 ${frame} bg-ink`}>
      <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" className="block w-full h-auto" />
    </div>
  )
  return (
    <div data-shot="screen" className={`border-2 ${frame} bg-ink`}>
      <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" className="block w-full h-auto" />
    </div>
  )
}

// The photos (IMG1, Kevin 2 Dec 2026; AI-made): AVIF with a JPEG for the rest, at 800 and 1350 wide and the source's own
// width (each source is under 2560), no metadata, in public/images/launch/. focus: the point object-position keeps in
// frame when a phone crops the photo (faces, the phone, the laptop, the ball). phone: the shape on a phone, if not its own.
type PhotoName = 'coach-phone' | 'tagging-laptop' | 'dusk-rally'
const PHOTOS: Record<PhotoName, { widths: number[]; width: number; height: number; focus: string; phone?: string }> = {
  'coach-phone': { widths: [800, 1350, 1448], width: 1448, height: 1086, focus: 'object-[50%_30%]' },
  'tagging-laptop': { widths: [800, 1350, 1672], width: 1672, height: 941, focus: 'object-[40%_50%]', phone: 'aspect-[4/3] md:aspect-auto' },
  'dusk-rally': { widths: [800, 1350, 1672], width: 1672, height: 941, focus: 'object-[68%_35%]' },
}
const photoSet = (name: PhotoName, ext: string) => PHOTOS[name].widths.map((w) => `/images/launch/${name}-${w}.${ext} ${w}w`).join(', ')
// In a band's words column: the window less the page's edges on a phone, half the 1104 px row less the gap from md.
const COLUMN_SIZES = '(min-width: 1152px) 524px, (min-width: 768px) calc(50vw - 52px), calc(100vw - 40px)'

// A band's photo, under its words, in the band's square 2 px frame. Lazy: none is above the fold.
function Photo({ name, alt, frame }: { name: PhotoName; alt: string; frame: string }) {
  const p = PHOTOS[name]
  return (
    <div data-photo={name} className={`mt-8 border-2 ${frame} bg-ink overflow-hidden`}>
      <picture>
        <source type="image/avif" srcSet={photoSet(name, 'avif')} sizes={COLUMN_SIZES} />
        <img src={`/images/launch/${name}-800.jpg`} srcSet={photoSet(name, 'jpg')} sizes={COLUMN_SIZES} alt={alt} width={p.width} height={p.height}
          loading="lazy" decoding="async" className={`block w-full h-auto object-cover ${p.focus} ${p.phone || ''}`} />
      </picture>
    </div>
  )
}

function Feature({ s, band, flip = false }: { s: (typeof S)[number]; band: Band; flip?: boolean }) {
  const b = BAND[band]
  const photo = (s as { photo?: PhotoName; photoAlt?: string })
  // A feature still in beta (TW8, Kevin 6 Dec 2026): a small square tag and one plain line under the band's own line.
  const beta = (s as { beta?: { tag: string; line: string } }).beta
  const shots = s.shots as Shot[]
  const pics = shots.length > 1
    ? <div className="flex items-start justify-center gap-4 sm:gap-8">{shots.map((x) => <Picture key={x.src} shot={x} frame={b.frame} />)}</div>
    : <Picture shot={shots[0]} frame={b.frame} />
  return (
    <section id={s.id} data-band={band} aria-labelledby={`${s.id}-title`} className={`${b.ground} py-16 sm:py-24 scroll-mt-16`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 grid gap-10 md:gap-14 md:grid-cols-2 md:items-center">
        <div className={flip ? 'md:order-2' : ''}>
          <p className={`${kicker} ${b.kicker}`}>{s.kicker}</p>
          <h2 id={`${s.id}-title`} className={h2}>{s.title}</h2>
          <span aria-hidden="true" className={`${rule} ${b.rule}`} />
          <p className={`mt-6 max-w-md text-lg leading-relaxed ${b.line}`}>{s.line}</p>
          {beta && (
            <p data-beta className={`mt-4 flex max-w-md items-center gap-2.5 text-[14px] leading-5 sm:text-base sm:leading-snug ${b.line}`}>
              <span data-beta-tag className={`shrink-0 border-2 ${b.frame} px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] leading-none`}>{beta.tag}</span>
              <span>{beta.line}</span>
            </p>
          )}
          {photo.photo && photo.photoAlt && <Photo name={photo.photo} alt={photo.photoAlt} frame={b.frame} />}
        </div>
        <div className={flip ? 'md:order-1' : ''}>{pics}</div>
      </div>
    </section>
  )
}

const HERO = '/images/launch/hero'
// The photo is cut to fill the hero (object-fit cover), which is taller than the photo's own shape, so it is drawn wider
// than the window: sizes says so, and the browser picks a file with enough pixels (never one stretched up).
const sizes = '(min-width: 768px) 170vw, 220vw'
const set = (ext: string) => [800, 1350, 2560].map((w) => `${HERO}-${w}.${ext} ${w}w`).join(', ')

export default function LaunchPage() {
  const H = copy.hero
  return (
    <div data-launch className="min-h-screen flex flex-col bg-lp-band text-lp-text">
      <SiteHeader signupHref={SIGN_UP} coaches="#for-coaches" prices="#prices" signOut />
      {/* The credit (LP2, Kevin 1 Dec 2026): a slim quiet strip under the header, this page only. Small print on navy
          (navy-muted, 9.0:1, the same in dark: the navy never changes), one line on a desktop, balanced when it wraps. */}
      <p data-credit className="bg-navy text-navy-muted">
        <span className="mx-auto block max-w-6xl px-5 sm:px-6 py-2 text-[13px] leading-snug text-balance">{copy.credit}</span>
      </p>

      {/* The hero. A phone: the headline over the photo, the line and the card under it on navy. md and up: the photo
          under it all, the words left and the card right. The photo is the page's one picture above the fold: eager,
          high priority, AVIF with a JPEG for the rest. */}
      <section data-hero aria-labelledby="hero-title" className="relative isolate bg-navy text-paper">
        <div className="absolute inset-x-0 top-0 -z-10 h-[380px] sm:h-[440px] md:h-full overflow-hidden">
          <picture>
            <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
            <img src={`${HERO}-1350.jpg`} srcSet={set('jpg')} sizes={sizes} alt={H.photoAlt} width={2576} height={1093}
              fetchPriority="high" decoding="async" className="h-full w-full object-cover object-[38%_center]" />
          </picture>
          {/* The light navy shade: enough under the words for them to read, the players still clear. */}
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,34,64,0.35)_0%,rgba(14,34,64,0.55)_60%,rgba(14,34,64,0.95)_100%)] md:bg-[linear-gradient(90deg,rgba(14,34,64,0.88)_0%,rgba(14,34,64,0.62)_45%,rgba(14,34,64,0.25)_100%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-5 sm:px-6 md:py-20 lg:py-24 md:grid md:grid-cols-[minmax(0,1fr)_400px] lg:grid-cols-[minmax(0,1fr)_430px] md:gap-12 md:items-center">
          <div>
            <div className="min-h-[380px] sm:min-h-[440px] md:min-h-0 flex flex-col justify-end pb-6 md:pb-0">
              {/* The small caps line on a solid navy strip: small words over a bright photo never fall under AA. */}
              <p className="flex"><span data-hero-category className="bg-navy px-2.5 py-1.5 text-[13px] sm:text-sm font-bold uppercase tracking-[0.14em] text-paper">{H.category}</span></p>
              <h1 id="hero-title" data-launch-headline className="mt-3 text-[44px] sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.02] text-balance [text-shadow:0_2px_18px_rgba(14,34,64,0.6)]">{headlineOf(copy)}</h1>
              <span aria-hidden="true" className={`${rule} bg-copper`} />
            </div>
            <p data-hero-line className="pt-1 md:pt-6 max-w-xl text-lg sm:text-xl leading-relaxed text-paper">{H.line}</p>
          </div>
          <div className="mt-8 md:mt-0 pb-10 md:pb-0">
            <SignUpCard id="sign-up" />
          </div>
        </div>
      </section>

      <Feature s={S[0]} band="white" />
      <Feature s={S[1]} band="navy" flip />
      <Feature s={S[2]} band="white" />
      <Feature s={S[3]} band="copper" flip />

      {/* Coming soon (LP2): black, the heading and three cards (launch-soon.tsx), side by side from md, stacked on a phone. */}
      <section data-band="soon" aria-labelledby="soon-title" className="bg-ink text-paper py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <h2 id="soon-title" className={h2Text}>{copy.soon.label}</h2>
          <span aria-hidden="true" className={`${rule} bg-copper`} />
          <div className="mt-10"><ComingSoon /></div>
        </div>
      </section>

      {/* Prices (LP2, Kevin 1 Dec 2026): white (the dark panel in dark), three square cards with 2 px lines, side by side
          from md. Every word and price is copy, none worked out here; no VAT line. The coaches' card has the button to
          the coaches' sign-up. A phone (SW1, Kevin 4 Dec 2026): one row you swipe with three dots under it
          (launch-prices.tsx), then what coaches get, one line each. id="prices": the phone menu's Prices row lands
          here, clear of the header (scroll-mt). */}
      <section id="prices" data-band="prices" aria-labelledby="prices-title" className="bg-lp-band text-lp-text py-16 sm:py-24 scroll-mt-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <h2 id="prices-title" className={h2Text}>{copy.prices.title}</h2>
          <span aria-hidden="true" className={`${rule} bg-copper`} />
          <PriceCards />
          {/* Coaches get (a phone only): the small caps line, the bold line, then a tick and a line each, 44 px or more,
              a hairline between. The "After the first 100" line is the coaches' card's own (kept there, so it is always
              on the same screen as the struck price), not said twice here. */}
          <div data-coaches-get className="md:hidden mt-6">
            <h3 className={`${kicker} text-lp-kicker`}>{GET.label}</h3>
            <p className="mt-2 text-lg font-bold leading-snug">{GET.bold}</p>
            <ul className="mt-3 divide-y divide-edge border-y border-edge">
              {GET.lines.map((l) => (
                <li key={l} className="flex min-h-11 items-center gap-3 py-2 text-base">
                  <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="shrink-0 text-lp-kicker">
                    <path d="M4 10.5l4 4 8-9" />
                  </svg>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* LP2: under the closing card the band stops at 40/48 px, so no empty navy block sits above the footer (it was this
          band's own 96 px bottom padding, not the footer). */}
      {/* IMG1: the dusk rally behind it, under a navy shade at 75%: white words stay 7.1:1 or better even over a pure white
          pixel (the photo has some), and the card is solid white. Lazy, the last band on the page. */}
      <section data-band="closing" aria-labelledby="closing-title" className="relative isolate bg-navy text-paper pt-16 sm:pt-24 pb-10 sm:pb-12">
        <div data-photo="dusk-rally" className="absolute inset-0 -z-10 overflow-hidden">
          <picture>
            <source type="image/avif" srcSet={photoSet('dusk-rally', 'avif')} sizes="100vw" />
            <img src="/images/launch/dusk-rally-1350.jpg" srcSet={photoSet('dusk-rally', 'jpg')} sizes="100vw" alt={copy.closing.photoAlt}
              width={PHOTOS['dusk-rally'].width} height={PHOTOS['dusk-rally'].height} loading="lazy" decoding="async"
              className={`h-full w-full object-cover ${PHOTOS['dusk-rally'].focus}`} />
          </picture>
          <div aria-hidden="true" data-photo-shade className="absolute inset-0 bg-navy/75" />
        </div>
        <div className="mx-auto max-w-6xl px-5 sm:px-6 grid gap-10 md:grid-cols-[minmax(0,1fr)_400px] lg:grid-cols-[minmax(0,1fr)_430px] md:gap-12 md:items-center">
          <div>
            <h2 id="closing-title" className="text-[40px] sm:text-6xl font-bold tracking-tight leading-[1.02] text-balance">{copy.closing.title}</h2>
            <span aria-hidden="true" className={`${rule} bg-copper`} />
            <p className="mt-6 max-w-md text-lg leading-relaxed">{copy.closing.line}</p>
          </div>
          <SignUpCard id="sign-up-again" />
        </div>
      </section>

      {/* The one footer every page has (SP1, site-parts.tsx): the free tools on the left, the rest on the right; on a
          phone each group its own rows. No gap above it: the closing band is navy too. */}
      <Footer top="" />
      {/* A phone (SW1): the sticky Sign up free, to the same card as the header's, and the page's bottom padding for
          it (launch-sticky.tsx). */}
      <StickySignUp href={SIGN_UP} />
    </div>
  )
}
