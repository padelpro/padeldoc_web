import copy from './_copy/launch.json'
import { headlineOf, linesOf, valueTotal } from './launch'
import { HERO_PHOTO, POSE, angleArc } from './launch-demo'
import { ScorePanel, ShotPanel, ThenNowPanel, WeekPanel } from './launch-panel'
import ComingSoon, { TellMe } from './launch-soon'
import PriceCards from './launch-prices'
import SignUpCard from './launch-signup'
import StickySignUp from './launch-sticky'
import PlayerSignUp from './launch-player'
import SwipeRow from './swipe-row'
import { Footer, SiteHeader } from './site-parts'
import { BTN_ON_NAVY, BTN_PRIMARY } from './ui'

// The launch landing page (padel-coach-src specs/launch-1-scope.md, Kevin 13 Nov 2026; the new look LP1, Kevin 30 Nov
// 2026, option C: strong colour, sharp lines, a big photo with the sign-up card on it). Its main goal is sign-up.
// Every word is in _copy/launch.json.
// WS2 (Kevin 13 Dec 2026, his canvas of the page): the two-line headline, the four pillars under the hero (Analyse,
// Develop, Perform, Connect, each a link to its section), the bands relabelled, Perform (sand, coming soon, Training's
// Tell me), Connect (the coaches' copper band, its quote at the foot), For players (sand), Who built it and Research
// (navy), Coming soon (Academy and Community), What you can stop paying for (its figures from Prices), then Prices.
// A phone (SW1, Kevin 4 Dec 2026): the header's menu button and full-screen menu (site-menu.tsx), the price cards as one
// row you swipe with what coaches get under it, and a sticky Sign up free at the bottom of the screen.
// HP1 (Kevin 15 Dec 2026, "the pick"): the look only; what the page does is as it was. Top to bottom: the shared navy
// header; the credit strip; the hero on navy (the words, then the photo in a 2 px frame with a pose drawn on its front
// player, and the sign-up card); the four pillars in one frame; Analyse - Tracker (white, a drawn score panel);
// Analyse - Tagger (navy, its screenshot in a panel); Develop (white, the Analyser's screenshot in a panel); Perform
// (sand, a drawn sample week, four dashed cards); Connect (copper, a drawn player page); For players (sand, the photo);
// Who built it and Research (navy); Coming soon (white, two dashed cards); What you can stop paying for (sand, four
// cards); Prices (white); Ready when you are (navy, the same card); the footer. The panels are launch-panel.tsx, the
// rows you swipe on a phone swipe-row.tsx. The phone, the watch, the courtside laptop photo and the player-page
// screenshot are no longer drawn here (their files stay).
//
// Light and dark: [data-launch] on the page; on a device set to dark the white bands go to the dark panel with light
// words (globals.css --lp-*) and the sand bands to near black; the photos, the navy and copper bands, the white
// sign-up card and the copper band's white panel stay as they are.
const S = copy.sections
type Shot = { src: string; small?: string; width: number; height: number; alt: string }
type Band = 'white' | 'navy' | 'copper' | 'sand'
const GET = copy.prices.get
const P = copy.perform, PL = copy.players, AB = copy.about, V = copy.value, D = copy.samples
// Where Sign up free goes on this page, from the header, the phone's menu and the sticky bar: the hero's sign-up card.
const SIGN_UP = '#sign-up'

// Each band's colours: its ground and words, the small caps line over the heading, the rule under it, the frames.
const BAND: Record<Band, { ground: string; kicker: string; rule: string; frame: string; line: string; hair: string }> = {
  white: { ground: 'bg-lp-band text-lp-text', kicker: 'text-lp-kicker', rule: 'bg-copper', frame: 'border-lp-line', line: 'text-lp-text', hair: 'border-lp-text/15' },
  navy: { ground: 'bg-navy text-paper', kicker: 'text-copper-light', rule: 'bg-copper', frame: 'border-paper', line: 'text-paper', hair: 'border-paper/20' },
  copper: { ground: 'bg-copper text-paper', kicker: 'text-paper', rule: 'bg-ink', frame: 'border-ink', line: 'text-paper', hair: 'border-paper/30' },
  // WS2: the canvas's sand (the site's band colour, near black in dark). Its small caps line is the darker copper (link),
  // as copper itself reads under 4.5:1 on sand.
  sand: { ground: 'bg-band text-lp-text', kicker: 'text-link dark:text-lp-kicker', rule: 'bg-copper', frame: 'border-lp-line', line: 'text-lp-text', hair: 'border-lp-text/15' },
}
// A heading in lines: each line of the words its own block, so a break in the copy is kept at every width.
const Lines = ({ words }: { words: string }) => <>{linesOf(words).map((l) => <span key={l} className="block">{l}</span>)}</>
const kicker = 'text-sm font-bold uppercase tracking-[0.14em]'
const h2Text = 'text-[34px] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance'
const h2 = `mt-3 ${h2Text}`
const rule = 'mt-5 block h-1.5 w-20'
// HP1: a band's own space above and below, 52 px on a phone and 80 from md, and its row of two halves.
const pad = 'py-[52px] md:py-20'
const wrap = 'mx-auto max-w-6xl px-5 sm:px-6'
const halves = 'grid gap-8 md:gap-14 md:grid-cols-2 md:items-center'
// A dashed card: coming soon.
const DASHED = 'border-2 border-dashed border-lp-muted text-lp-muted'

// The photos (IMG1, Kevin 2 Dec 2026; AI-made): AVIF with a JPEG for the rest, at 800 and 1350 wide and the source's own
// width (each source is under 2560), no metadata, in public/images/launch/. focus: the point object-position keeps in
// frame when a phone crops the photo (faces, the phone, the ball).
type PhotoName = 'coach-phone' | 'dusk-rally'
const PHOTOS: Record<PhotoName, { widths: number[]; width: number; height: number; focus: string }> = {
  'coach-phone': { widths: [800, 1350, 1448], width: 1448, height: 1086, focus: 'object-[50%_30%]' },
  'dusk-rally': { widths: [800, 1350, 1672], width: 1672, height: 941, focus: 'object-[68%_35%]' },
}
const photoSet = (name: PhotoName, ext: string) => PHOTOS[name].widths.map((w) => `/images/launch/${name}-${w}.${ext} ${w}w`).join(', ')
// In a band's half: the window less the page's edges on a phone, half the 1104 px row less the gap from md.
const COLUMN_SIZES = '(min-width: 1152px) 524px, (min-width: 768px) calc(50vw - 52px), calc(100vw - 40px)'

// A band's photo. Lazy: none is above the fold.
function Photo({ name, alt }: { name: PhotoName; alt: string }) {
  const p = PHOTOS[name]
  return (
    <div data-photo={name} className="bg-ink overflow-hidden">
      <picture>
        <source type="image/avif" srcSet={photoSet(name, 'avif')} sizes={COLUMN_SIZES} />
        <img src={`/images/launch/${name}-800.jpg`} srcSet={photoSet(name, 'jpg')} sizes={COLUMN_SIZES} alt={alt} width={p.width} height={p.height}
          loading="lazy" decoding="async" className={`block w-full h-auto object-cover ${p.focus}`} />
      </picture>
    </div>
  )
}

// A band of two halves: the words (the small caps line, the heading, the rule, the line, then what the section has:
// a list, a boxed note, the Beta line), and its panel (children). flip: the panel on the left from md; on a phone the
// words always come first.
function Feature({ s, band, flip = false, children }: { s: (typeof S)[number]; band: Band; flip?: boolean; children: React.ReactNode }) {
  const b = BAND[band]
  // A feature still in beta (TW8, Kevin 6 Dec 2026): a small square tag and one plain line under the band's own line.
  const beta = (s as { beta?: { tag: string; line: string } }).beta
  // WS2: the Tagger's four lines and its boxed note.
  const list = (s as { list?: string[] }).list
  const note = (s as { note?: { label: string; line: string } }).note
  return (
    <section id={s.id} data-band={band} aria-labelledby={`${s.id}-title`} className={`${b.ground} ${pad} scroll-mt-16`}>
      <div className={`${wrap} ${halves}`}>
        <div className={flip ? 'md:order-2' : ''}>
          <p className={`${kicker} ${b.kicker}`}>{s.kicker}</p>
          <h2 id={`${s.id}-title`} className={h2}><Lines words={s.title} /></h2>
          <span aria-hidden="true" className={`${rule} ${b.rule}`} />
          <p className={`mt-6 max-w-md text-lg leading-relaxed ${b.line}`}>{s.line}</p>
          {list && (
            <ul data-list className={`mt-5 max-w-md border-t ${b.hair}`}>
              {list.map((l) => (
                <li key={l} className={`flex items-start gap-3 border-b ${b.hair} py-2.5 text-base font-semibold leading-snug ${b.line}`}>
                  <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className={`mt-px shrink-0 ${b.kicker}`}>
                    <path d="M4 10.5l4 4 8-9" />
                  </svg>
                  {l}
                </li>
              ))}
            </ul>
          )}
          {note && (
            <div data-note className="mt-6 max-w-md border-2 border-copper-light px-4 py-3.5">
              <p className={`text-[13px] font-bold uppercase tracking-[0.12em] ${b.kicker}`}>{note.label}</p>
              <p className={`mt-1 text-[17px] leading-snug ${b.line}`}>{note.line}</p>
            </div>
          )}
          {beta && (
            <p data-beta className={`mt-6 flex max-w-md items-center gap-2.5 text-[14px] leading-5 sm:text-[15px] sm:leading-snug ${b.line}`}>
              <span data-beta-tag className="shrink-0 bg-copper px-2 py-1 text-[11px] font-bold uppercase tracking-[0.13em] leading-none text-paper">{beta.tag}</span>
              <span>{beta.line}</span>
            </p>
          )}
        </div>
        <div data-feature-panel className={flip ? 'md:order-1' : ''}>{children}</div>
      </div>
    </section>
  )
}

const HERO = '/images/launch/hero'
// The hero photo's box is the page's column on a phone (the window's full width) and the hero's left column from lg;
// between md and lg it is the page's full row. On a phone the photo is drawn wider than its box (cut to 7 by 4), and
// sizes says so, so the browser picks a file with enough pixels (never one stretched up).
const sizes = '(min-width: 1152px) 626px, (min-width: 1024px) calc(100vw - 526px), (min-width: 768px) calc(100vw - 52px), 135vw'
const set = (ext: string) => [800, 1350, 2560].map((w) => `${HERO}-${w}.${ext} ${w}w`).join(', ')
// The photo and the pose drawn on it are one box, cut together (launch-demo.ts HERO_CUT): on a phone it fills the
// frame's height and 30% of what is cut goes off the left; from md it fills the width and 80% goes off the top.
const HERO_CUT_BOX = 'absolute left-[30%] top-0 h-full aspect-[2576/1093] -translate-x-[30%] md:left-0 md:top-[80%] md:h-auto md:w-full md:translate-x-0 md:-translate-y-[80%]'

// The pillars' icons (HP1): bars, a play button in a frame, a pulse, a speech box. Drawn, hidden from a screen reader.
const PILLAR_ICON: Record<string, string> = {
  during: 'M3 28V18H9V28ZM13 28V10H19V28ZM23 28V4H29V28Z',
  'any-shot': 'M3 3H12M3 3V12M29 3H20M29 3V12M3 29V20M3 29H12M29 29V20M29 29H20M12 9V23L23 16Z',
  perform: 'M0 17H8L13 5L19 27L24 17H32',
  'for-coaches': 'M3 4H29V23H15L7 29V23H3ZM9 11H23M9 16H19',
}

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

      {/* The hero (HP1): navy, the photo no longer behind the words. A phone: the words, the photo edge to edge, the
          card. From md: the words left and the card right, the photo under both; from lg the photo is under the words
          in the left column, the card beside them. The photo is the page's one picture above the fold: eager, high
          priority, AVIF with a JPEG for the rest; it keeps its alt, and all that is drawn on it (the pose over the
          front player, the one angle label, the caption, the time bar) is hidden from a screen reader. */}
      <section data-hero aria-labelledby="hero-title" className="bg-navy text-paper">
        <div className={`${wrap} pt-6 pb-9 md:py-8 md:grid md:grid-cols-[minmax(0,1fr)_400px] lg:grid-cols-[minmax(0,1fr)_430px] md:gap-x-12 md:items-center`}>
          {/* The words and the photo: one column from lg; from md to lg its two parts sit in the hero's own grid. */}
          <div className="md:contents lg:block">
          <div className="md:col-start-1 md:row-start-1">
            <p data-hero-category className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.13em] text-copper-light">{H.category}</p>
            {/* WS2: two lines, the break kept at every width; the second never splits (nowrap), so its size follows the
                window on a phone (at 360 it just fits the 320 px column). From md to lg the words' column is under
                300 px at 768, so the size follows the window there too (35 px at 768). HP1: the second line in
                copper-light. */}
            <h1 id="hero-title" data-launch-headline className="mt-3.5 text-[clamp(30px,10.1vw,54px)] md:text-[clamp(34px,4.6vw,60px)] lg:text-[clamp(44px,4.85vw,66px)] font-bold tracking-tight leading-[1.04]">
              {linesOf(headlineOf(copy)).map((l, i) => <span key={l} className={i > 0 ? 'block whitespace-nowrap text-copper-light' : 'block'}>{l}</span>)}
            </h1>
            <p data-hero-line className="mt-3.5 max-w-xl text-lg leading-relaxed text-paper">{H.line}</p>
          </div>
          <div data-hero-photo className="relative mt-5 -mx-5 aspect-[7/4] overflow-hidden border-y-2 border-paper bg-ink sm:-mx-6 md:col-span-2 md:row-start-2 md:mx-0 md:mt-6 md:aspect-[2.95] md:border-2">
            <div data-hero-cut className={HERO_CUT_BOX}>
              <picture>
                <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
                <img src={`${HERO}-1350.jpg`} srcSet={set('jpg')} sizes={sizes} alt={H.photoAlt} width={HERO_PHOTO.width} height={HERO_PHOTO.height}
                  fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full" />
              </picture>
              <svg aria-hidden="true" data-hero-pose viewBox={`0 0 ${HERO_PHOTO.width} ${HERO_PHOTO.height}`} className="absolute inset-0 h-full w-full">
                <g fill="none" stroke="var(--color-copper-light)" strokeWidth="11" strokeLinecap="round">
                  {POSE.bones.map(([a, b]) => <line key={`${a}-${b}`} x1={POSE.joints[a][0]} y1={POSE.joints[a][1]} x2={POSE.joints[b][0]} y2={POSE.joints[b][1]} />)}
                  <path d={angleArc(62)} strokeWidth="7" stroke="var(--color-paper)" />
                </g>
                <g fill="var(--color-paper)" stroke="var(--color-copper)" strokeWidth="5">
                  {Object.entries(POSE.joints).map(([k, [x, y]]) => <circle key={k} data-joint={k} cx={x} cy={y} r="13" />)}
                </g>
                <rect x={POSE.label.x} y={POSE.label.y} width={POSE.label.width} height={POSE.label.height} fill="var(--color-navy)" />
                <text x={POSE.label.x + POSE.label.width / 2} y={POSE.label.y + 49} textAnchor="middle" fill="var(--color-paper)" fontSize="48" fontWeight="500" fontFamily="var(--font-mono)">{D.hero.angle}</text>
              </svg>
            </div>
            <p aria-hidden="true" data-hero-caption className="absolute right-2 top-2 bg-navy px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase leading-snug tracking-[0.04em] text-paper md:right-3 md:top-3 md:text-xs">{D.demo} / {D.hero.clip}</p>
            <span aria-hidden="true" data-hero-time className="absolute inset-x-0 bottom-0 block h-1.5 bg-paper/50"><span className="block h-full w-[42%] border-r-4 border-paper bg-copper-light" /></span>
          </div>
          </div>
          <div className="mt-8 md:col-start-2 md:row-start-1 md:mt-0">
            <SignUpCard id="sign-up" />
          </div>
        </div>
      </section>

      {/* The pillars (WS2): four links to their sections, one row of four from md, two by two on a phone. HP1: one 2 px
          frame round the four with a line between, each its icon, its name and its line. */}
      <nav data-pillars aria-label={copy.pillars.links.map((l) => l.name).join(', ')} className="bg-lp-band text-lp-text">
        <div className={`${wrap} py-6`}>
          <ul className="grid grid-cols-2 md:grid-cols-4 border-2 border-lp-line">
            {copy.pillars.links.map((l, i) => (
              <li key={l.name} className={`border-lp-line ${i % 2 ? 'border-l-2' : i ? 'md:border-l-2' : ''} ${i > 1 ? 'max-md:border-t-2' : ''}`}>
                <a href={`#${l.to}`} data-pillar={l.to} className="flex h-full min-h-[76px] items-center gap-1.5 px-2 py-2.5 md:min-h-[84px] md:gap-3 md:p-3 lg:p-4 hover:bg-lp-text/5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-copper">
                  <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.3" className="w-5 shrink-0 text-lp-kicker md:w-6 lg:w-[34px]"><path d={PILLAR_ICON[l.to]} /></svg>
                  <span className="min-w-0">
                    <span className="block text-[17px] font-bold leading-[1.3] lg:text-[21px]">{l.name}</span>
                    <span className="block text-[11.5px] font-medium leading-tight text-lp-muted md:text-xs lg:text-sm">{l.line}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <Feature s={S[0]} band="white"><ScorePanel /></Feature>
      <Feature s={S[1]} band="navy" flip><ShotPanel kind="tags" shot={(S[1].shots as Shot[])[0]} look="navy" /></Feature>
      <Feature s={S[2]} band="white"><ShotPanel kind="pose" shot={(S[2].shots as Shot[])[0]} /></Feature>

      {/* Perform (WS2): sand, coming soon. HP1: left, the small caps line with its Coming soon tag, the heading and
          Training's Tell me straight under it (Coming soon's own, the same list); right, the drawn sample week in a
          dashed frame. Under both, the four features, each a dashed card: two by two from md, one row you swipe on a
          phone, with its hint and dots. */}
      <section id={P.id} data-band="perform" aria-labelledby="perform-title" className={`${BAND.sand.ground} ${pad} scroll-mt-16`}>
        <div className={wrap}>
          <div className={halves}>
            <div>
              <p className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                <span className={`${kicker} ${BAND.sand.kicker}`}>{P.kicker}</span>
                <span data-soon-tag className="bg-copper px-2 py-1 text-[11px] font-bold uppercase tracking-[0.13em] leading-none text-paper">{P.tag}</span>
              </p>
              <h2 id="perform-title" className={h2}>{P.title}</h2>
              <span aria-hidden="true" className={`${rule} ${BAND.sand.rule}`} />
              <div className="mt-6"><TellMe id={P.tell.id as 'training'} name={P.tell.name} tone="light" /></div>
            </div>
            <WeekPanel />
          </div>
          <div data-perform-cards className="mt-8">
            <SwipeRow id="perform" hint={copy.swipeAll} names={P.items.map((it) => it.name)}>
              {P.items.map((it) => (
                <li key={it.name} data-perform-item className={`${DASHED} p-5 md:p-6`}>
                  <h3 className="text-xl font-bold leading-snug tracking-tight">{it.name}</h3>
                  <p className="mt-3 text-base leading-relaxed">{it.line}</p>
                </li>
              ))}
            </SwipeRow>
          </div>
        </div>
      </section>

      {/* Connect (WS2): the coaches' copper band. HP1: the words left, and right one drawn panel, white with black
          words in light and dark (a made-up player's page, then and now); on a phone the words then the panel. Under
          it all, centred, the quote. */}
      <section id={S[3].id} data-band="copper" aria-labelledby={`${S[3].id}-title`} className={`${BAND.copper.ground} ${pad} scroll-mt-16`}>
        <div className={wrap}>
          <div className={halves}>
            <div data-connect-words>
              <p className={`${kicker} ${BAND.copper.kicker}`}>{S[3].kicker}</p>
              <h2 id={`${S[3].id}-title`} className={h2}>{S[3].title}</h2>
              <span aria-hidden="true" className={`${rule} ${BAND.copper.rule}`} />
              {[S[3].line, ...((S[3] as { more?: string[] }).more || [])].map((p, i) => (
                <p key={p} className={`${i ? 'mt-4' : 'mt-6'} max-w-xl text-lg leading-relaxed text-paper`}>{p}</p>
              ))}
            </div>
            <ThenNowPanel />
          </div>
          <p data-quote className="mt-9 md:mt-12 text-center text-[24px] sm:text-[32px] font-bold leading-[1.3] text-paper">{(S[3] as { quote?: string }).quote}</p>
        </div>
      </section>

      {/* For players (WS2): sand, the heading, the line, Sign up free to the hero's card with I'm a player picked.
          HP1: from md the coach-and-player photo left and the words right; on a phone the words and the button first,
          the photo under them. */}
      <section id={PL.id} data-band="players" aria-labelledby="players-title" className={`${BAND.sand.ground} ${pad} scroll-mt-16`}>
        <div className={`${wrap} ${halves}`}>
          <div className="md:order-2">
            <p className={`${kicker} ${BAND.sand.kicker}`}>{PL.kicker}</p>
            <h2 id="players-title" className={h2}>{PL.title}</h2>
            <span aria-hidden="true" className={`${rule} ${BAND.sand.rule}`} />
            <p className="mt-6 max-w-xl text-lg leading-relaxed">{PL.line}</p>
            <div className="mt-6"><PlayerSignUp href={PL.href} label={PL.button} className={`${BTN_PRIMARY} min-h-12 px-6 text-[17px]`} /></div>
          </div>
          <div className="md:order-1">{S[3].photo && S[3].photoAlt && <Photo name={S[3].photo as PhotoName} alt={S[3].photoAlt} />}</div>
        </div>
      </section>

      {/* Who built it, and Research (WS2): navy, two columns from md (Research behind a copper line), stacked on a phone. */}
      <section id="who-built-it" data-band="about" aria-labelledby="about-title" className={`bg-navy text-paper ${pad} scroll-mt-16`}>
        <div className={`${wrap} grid gap-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-20 md:items-center`}>
          <div>
            <p className={`${kicker} text-copper-light`}>{AB.kicker}</p>
            <h2 id="about-title" className={h2}>{AB.title}</h2>
            <span aria-hidden="true" className={`${rule} bg-copper`} />
            <p className="mt-6 max-w-xl text-lg leading-relaxed">{AB.line}</p>
          </div>
          <div data-research className="border-t-[3px] border-copper pt-10 md:border-t-0 md:pt-0 md:border-l-[3px] md:pl-8">
            <p className={`${kicker} text-copper-light`}>{AB.research.kicker}</p>
            <h3 className="mt-3 text-[26px] sm:text-[30px] font-bold leading-[1.15] tracking-tight text-balance">{AB.research.title}</h3>
            <p className="mt-3 text-lg leading-relaxed text-navy-muted">{AB.research.line}</p>
            <a href={AB.research.href} data-research-link className={`${BTN_ON_NAVY} mt-5 min-h-12 px-6 text-[17px]`}>{AB.research.button}</a>
          </div>
        </div>
      </section>

      {/* Coming soon (LP2): the heading and its cards (launch-soon.tsx), side by side from md, one under the other on a
          phone. WS2: Academy and Community; Training moved to Perform. White, as Kevin's board (Kevin 13 Dec 2026; was
          black). HP1: each card dashed. */}
      <section data-band="soon" aria-labelledby="soon-title" className="bg-lp-band text-lp-text py-[52px] md:py-20">
        <div className={wrap}>
          <h2 id="soon-title" className={h2Text}>{copy.soon.label}</h2>
          <span aria-hidden="true" className={`${rule} bg-copper`} />
          <div className="mt-8"><ComingSoon /></div>
        </div>
      </section>

      {/* What you can stop paying for (WS2): four boxes, the last drawn as coming soon (a dashed line and grey words),
          then the total, its figures from the Prices block's coaches card (valueTotal). HP1: sand; two by two from md,
          one row you swipe on a phone, with its hint and dots. */}
      <section id="stop-paying" data-band="value" aria-labelledby="value-title" className={`${BAND.sand.ground} ${pad} scroll-mt-16`}>
        <div className={wrap}>
          <p className={`${kicker} ${BAND.sand.kicker}`}>{V.kicker}</p>
          <h2 id="value-title" className={h2}>{V.title}</h2>
          <span aria-hidden="true" className={`${rule} bg-copper`} />
          <div data-value-boxes className="mt-7">
            <SwipeRow id="value" hint={copy.swipeAll} names={V.boxes.map((x) => x.name)}>
              {V.boxes.map((x) => (
                <li key={x.name} data-value-box={(x as { soon?: boolean }).soon ? 'soon' : 'live'}
                  className={(x as { soon?: boolean }).soon ? `${DASHED} p-5 md:p-6` : 'border-2 border-lp-line p-5 md:p-6'}>
                  <p className="text-xl font-bold leading-snug">{x.name}</p>
                  <p className="mt-1 text-base leading-snug text-lp-muted">{x.line}</p>
                </li>
              ))}
            </SwipeRow>
          </div>
          <p data-value-total className="mt-7 text-[22px] sm:text-[28px] font-bold leading-snug tracking-tight">{valueTotal(V.total, copy.prices.cards.find((c) => c.id === 'coaches'))}</p>
        </div>
      </section>

      {/* Prices (LP2, Kevin 1 Dec 2026): white (the dark panel in dark), three square cards with 2 px lines, side by side
          from md. Every word and price is copy, none worked out here; no VAT line. The coaches' card has the button to
          the coaches' sign-up. A phone (SW1, Kevin 4 Dec 2026): one row you swipe with three dots under it
          (launch-prices.tsx), then what coaches get, one line each. id="prices": the phone menu's Prices row lands
          here, clear of the header (scroll-mt). */}
      <section id="prices" data-band="prices" aria-labelledby="prices-title" className="bg-lp-band text-lp-text py-[52px] md:py-20 scroll-mt-16">
        <div className={wrap}>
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
