import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { headlineOf, emailOk, soonBody, withName, SOON_TOPICS, linesOf, valueTotal } from './launch.ts'

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
const copy = JSON.parse(read('./_copy/launch.json'))

// LP1 (Kevin 30 Nov 2026): the brief's headline is the fifth; the four before it kept, so one number still changes it.
// WS2 (Kevin 13 Dec 2026): the sixth, in two lines.
test('the headline is one number to change, and the page is built with WS2\'s, the sixth (13 Dec 2026)', () => {
  assert.equal(copy.headline, 6)
  assert.deepEqual(copy.headlines, [
    'See what really happens in your matches.',
    'Know where your points go.',
    'Your padel, on video and in numbers.',
    'Score your match. Then see why it went that way.',
    'Find out what wins you points.',
    'You and your coach on the same page.\nOn and off court.',
  ])
  assert.equal(headlineOf(copy), 'You and your coach on the same page.\nOn and off court.')
  assert.deepEqual(linesOf(headlineOf(copy)), ['You and your coach on the same page.', 'On and off court.'])
  for (const n of [1, 2, 3, 4, 5, 6]) assert.equal(headlineOf({ ...copy, headline: n }), copy.headlines[n - 1])
  // Anything that isn't one of the six: the first, never an empty page.
  for (const bad of [0, 7, 1.5, '2', null, undefined]) assert.equal(headlineOf({ ...copy, headline: bad }), copy.headlines[0])
  assert.equal(headlineOf({}), '')
})

// TW8 (Kevin 6 Dec 2026): watch tracking is in beta on selected watches; the page says so beside the scoring line.
test('the Beta line: a small tag and Kevin\'s exact words under the scoring line, no link, no watch named', () => {
  const during = copy.sections.find((s: { id: string }) => s.id === 'during')
  assert.deepEqual(during.beta, { tag: 'Beta', line: 'Watch tracking. In beta on selected watches.' })
  assert.deepEqual(copy.sections.filter((s: { beta?: unknown }) => s.beta).map((s: { id: string }) => s.id), ['during'], 'once on the page')
  const page = read('./launch-page.tsx')
  const at = page.indexOf('{beta && ('), line = page.indexOf('{s.line}</p>')
  // HP1 (Kevin 15 Dec 2026): the band's photo is gone, so "before the photo" is now "before the band's panel".
  assert.ok(line > 0 && at > line && at < page.indexOf('<div data-feature-panel'), 'under the band\'s own line, in the words\' half')
  const block = page.slice(at, page.indexOf(')}', at))
  assert.ok(block.includes('<p data-beta') && block.includes('<span data-beta-tag') && block.includes('{beta.tag}') && block.includes('{beta.line}'))
  assert.equal(/<a\b|<Link\b|href=|<button\b|onClick/.test(block), false, 'words only: no link, nothing to press')
  // No watch maker or model named anywhere on the page's words.
  assert.equal(/amazfit|zepp|garmin|apple watch|wear ?os|galaxy|pixel watch|fitbit|suunto|coros|polar\b/i.test(JSON.stringify(copy)), false)
})

// LP1: the page as Kevin's brief has it, every word pinned (the old role buttons and two rows went with the old look).
test('the whole page, top to bottom, in Kevin\'s words', () => {
  assert.deepEqual(copy.hero, {
    category: 'The padel platform for coaches and their players',
    line: 'Your matches, clips and plans in one place, shared with your coach.',
    photoAlt: copy.hero.photoAlt,
  })
  assert.ok(copy.hero.photoAlt.length > 20 && !/image of|photo of/i.test(copy.hero.photoAlt), 'a plain alt that says the scene')
  assert.deepEqual([copy.card.title, copy.card.sub, copy.card.player, copy.card.coach, copy.card.send, copy.card.signin],
    ['Sign up free', 'For players and coaches. No card.', "I'm a player", "I'm a coach", 'Sign up free', 'Already in? Log in'])
  assert.deepEqual(copy.sections.map((s: { id: string; kicker: string; title: string; line: string }) => [s.id, s.kicker, s.title, s.line]), [
    ['during', 'Analyse - Tracker', 'Score it on your phone or your watch.', 'Track points, track winners and errors, or just play free and track your effort.'],
    ['afterwards', 'Analyse - Tagger', 'Tag the video. See the key factors behind every point.', 'Winners, errors and serves, each tied to the moment in the video. Tap through your winners, or errors by shot type.'],
    ['any-shot', 'Develop', 'Technical analysis of strokes.\nFrame by frame.', 'Slow it down, annotate, measure, compare and share. Coach to player, player to coach.'],
    ['for-coaches', 'Connect', "Show your players they're getting better.", "Every lesson note, match review and clip you send to a player is there for you both. A month in, they can scroll back and see what you worked on, what changed and what's next."],
  ])
  for (const s of copy.sections) for (const shot of s.shots) {
    assert.ok(shot.alt && shot.width > 0 && shot.height > 0, shot.src)
    assert.ok(existsSync(new URL(`../public${shot.src}`, import.meta.url)), `the picture is in public/: ${shot.src}`)
  }
  assert.equal(copy.credit, "Built by Dr Kevin O'Brien, sport scientist, padel coach and Ireland international.")
  // LP2 (Kevin 1 Dec 2026): Coming soon as three cards, each with Tell me, then "✓ We'll email you".
  assert.deepEqual(copy.soon.names.map((n: { line: string }) => n.line), [
    'Run your coaches, groups and players in one place.',
    'Groups and a feed for your club and your players.',
  ])
  assert.deepEqual([copy.soon.open, copy.soon.send, copy.soon.tick, copy.soon.said], ['Tell me', 'Tell me', '✓', "We'll email you"])
  // LP2: Prices, every price as copy, no VAT wording.
  assert.equal(copy.prices.title, 'Prices')
  // SW1 (Kevin 4 Dec 2026): LP2's words kept; the coaches' card gains the later price (struck through before the
  // founding one) and its words for a screen reader, the players' card a button on a phone.
  assert.deepEqual(copy.prices.cards, [
    { id: 'players', name: 'Players', big: 'Free', line: 'Free with your coach. Free for every player at launch.', phoneButton: 'Sign up free', phoneHref: '#sign-up' },
    { id: 'coaches', name: 'Coaches', later: '€29', laterSaid: '€29 a month after the first 100 coaches.', big: '€10 a month',
      line: 'Founding price for the first 100 coaches, kept while you stay subscribed. 28 days free first, no card.',
      small: 'After the first 100: €29 a month or €290 a year.', button: 'Sign up free', href: '/coach/join' },
    { id: 'clubs', name: 'Clubs', big: 'Coming soon', line: 'Leagues, courts and your members in one place.' },
  ])
  assert.ok(!/VAT/i.test(JSON.stringify(copy.prices)))
  assert.deepEqual(copy.closing, { title: 'Ready when you are.', line: 'Free for players. Coaches start with 28 days free, no card.', photoAlt: 'A doubles rally on a padel court at dusk' })
  // The words live in the copy file, not the components (SW1: the price cards, the sticky bar and the phone's menu too).
  const page = ['./launch-page.tsx', './launch-signup.tsx', './launch-soon.tsx', './launch-prices.tsx', './launch-sticky.tsx', './site-menu.tsx', './launch-player.tsx', './launch-panel.tsx', './swipe-row.tsx'].map(read).join('\n')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\/.*$/gm, '')
  for (const w of ['Find out what', 'Sign up free', 'Ready when', 'Coming soon', 'Built by', 'Prices', '€', 'Tell me', 'email you', 'Gym and',
    'Swipe for', 'Show the', 'Coaches get', 'Every feature', 'Your players', 'Tracker', 'Tagger', 'Analyser', 'Tactics Board', 'Balance', '28 days', 'Log in', 'Close menu', 'For coaches', 'Research',
    // WS2
    'same page', 'Analyse', 'Develop', 'Perform', 'Connect', 'See every point', 'Playing someone', 'Fail to prepare', 'Free for players', 'in the lab', 'stop paying', 'WhatsApp', 'All here for', 'Training']) {
    assert.ok(!page.includes(w), `${w} is in the copy file`)
  }
  // LP2: the credit is a slim strip straight under the header (this page only), and its old navy band is gone; Prices
  // sits just before Ready when you are.
  const src = read('./launch-page.tsx')
  assert.ok(src.indexOf('<p data-credit') > src.indexOf('<SiteHeader') && src.indexOf('<p data-credit') < src.indexOf('<section data-hero'))
  assert.ok(!src.includes('data-band="credit"'))
  assert.ok(src.indexOf('data-band="soon"') < src.indexOf('data-band="prices"') && src.indexOf('data-band="prices"') < src.indexOf('data-band="closing"'))
  assert.ok(!read('./site-parts.tsx').includes('copy.credit'), 'not site wide')
  assert.equal(copy.soon.label, 'Coming soon')
  // WS2: Academy and Community; Training's Tell me moved to Perform, the same topic, so the same list.
  assert.deepEqual(copy.soon.names.map((n: { name: string }) => n.name), ['Academy', 'Community'])
  assert.deepEqual([copy.perform.tell.id, ...copy.soon.names.map((n: { id: string }) => n.id)], [...SOON_TOPICS])
  assert.equal(withName(copy.soon.ask, 'Training'), 'Tell me when Training is ready')
  assert.deepEqual(copy.footer.links.map((l: { name: string }) => l.name), ['Scoreboard', 'Americano', 'Balance Calculator', 'Tactics Board'])
  assert.deepEqual(copy.footer.legal.map((l: { name: string }) => l.name), ['Privacy', 'Terms'])
  // No em or en dashes anywhere in the words.
  const words = JSON.stringify({ ...copy, _about: '' })
  assert.ok(!/[–—]/.test(words))
  // No spaced hyphens (LP2), except Kevin's two small caps lines (WS2, 13 Dec 2026: "ANALYSE - TRACKER").
  assert.ok(!/ - /.test(words.replace('"Analyse - Tracker"', '').replace('"Analyse - Tagger"', '')), "no spaced hyphens (LP2)")
})

test('the email box sends a known name and a real-looking email, tidied', () => {
  assert.deepEqual(soonBody('training', '  Aoife@Example.com '), { topic: 'training', email: 'aoife@example.com' })
  assert.equal(soonBody('wellness', 'a@b.ie'), null, 'not a coming-soon name')
  for (const bad of ['', 'a', 'a@b', 'a b@c.ie', '@b.ie', 'a@.', null, 5, `${'a'.repeat(250)}@b.ie`]) assert.equal(emailOk(bad), false, String(bad))
  assert.equal(emailOk('kev@padel.ie'), true)
})

test('the page is at a preview address: today\'s home page is untouched, and no search engine is asked in', () => {
  const page = read('./preview/launch/page.tsx')
  assert.match(page, /robots: \{ index: false, follow: false \}/)
  // The home page becomes the launch page by one line: false until launch day, true from then (the test takes either,
  // so launch day is that one line and nothing else).
  assert.match(read('./site.ts'), /^export const LAUNCH_HOME: boolean = (false|true)$/m, 'one line, false or true')
  assert.ok(read('./page.tsx').includes('{LAUNCH_HOME ? <LaunchPage /> : <HomePage />}'))
  // With it on: the role pages go to the launch page, leave the sitemap, and the footer loses them.
  assert.ok(read('../next.config.ts').includes('LAUNCH_HOME ? LAUNCH_MOVED.map'))
  assert.ok(read('./sitemap.ts').includes('LAUNCH_HOME ? pages.filter'))
  assert.ok(read('./site.ts').includes("export const LAUNCH_MOVED = ['/players', '/coaches', '/clubs', '/tools/box-league']"))
  assert.ok(!read('./sitemap.ts').includes('preview'), 'not in the sitemap')
  assert.ok(existsSync(new URL('./launch-page.tsx', import.meta.url)))
  // Dark is for this page only.
  const css = read('./globals.css')
  assert.match(css, /@media \(prefers-color-scheme: dark\) \{\s+html:has\(\[data-launch\]\)/)
  assert.match(read('./launch-page.tsx'), /<div data-launch /)
})

// Launch 1 stage 3 (Kevin 13 Nov 2026): the box sends a confirm email first, and the email's link lands on a page that
// POSTs its token.
test('coming soon is confirmed first: the box says to check your email, and /launch/confirm posts the link\'s token', async () => {
  const { tokenOf, confirmSaid } = await import('./launch.ts')
  assert.equal(copy.soon.done, 'Check your email to confirm.')
  assert.equal(confirmSaid('done', 'Training', copy.confirm), "Done. You'll get an email once Training is open.")
  assert.equal(confirmSaid('open', 'Academy', copy.confirm), 'Academy is open already.')
  assert.equal(confirmSaid('expired', '', copy.confirm), 'That link has run out. Ask again on the home page.')
  assert.equal(confirmSaid('nonsense', '', copy.confirm), copy.confirm.failed)
  const t = 'training.1794000000.bWFldmVAZXhhbXBsZS50ZXN0.q3Jz-_AbC'
  assert.equal(tokenOf(`?t=${t}`), t)
  for (const bad of ['', '?t=', '?t=x', '?t=training.1.x.y', '?t=<script>.1794000000.a.b', `?x=${t}`]) assert.equal(tokenOf(bad), '', bad)
  const page = read('./launch/confirm/confirm.tsx')
  assert.ok(page.includes("fetch(`${WORKER}/v1/launch/confirm`, { method: 'POST'"), 'a POST once the page has loaded: a scanner that only fetches the link confirms nothing')
  assert.ok(read('./launch/confirm/page.tsx').includes('robots: { index: false, follow: false }'))
  const box = read('./launch-soon.tsx')
  assert.ok(box.includes('JSON.stringify({ ...body, website: trap })') && !box.includes('TODO'))
  for (const v of Object.values(copy.confirm)) assert.ok(!/[–—]/.test(String(v)), String(v))
})

// LC1 (Kevin 2 Dec 2026): /launch/confirm in the /signin look. Navy page, the wordmark header with its copper rule, the
// white card with a 6 px copper top, one line, a copper "Back to The Padel Doc" to /. Every state in the same card.
test('LC1: the confirm page in the /signin look, one line and a copper button home, in every state', async () => {
  const { confirmSaid } = await import('./launch.ts')
  for (const name of ['Training', 'Academy', 'Community']) {
    assert.equal(confirmSaid('done', name, copy.confirm), `Done. You'll get an email once ${name} is open.`)
  }
  assert.deepEqual([copy.perform.tell.name, ...copy.soon.names.map((n: { name: string }) => n.name)], ['Training', 'Academy', 'Community'])
  assert.equal(copy.confirm.home, 'Back to The Padel Doc')
  const page = read('./launch/confirm/confirm.tsx')
  assert.match(page, /className="min-h-screen flex flex-col bg-navy text-paper"/)
  assert.match(page, /<header className="bg-navy border-b-4 border-copper">/)
  assert.match(page, /data-confirm-card className="\[color-scheme:light\] bg-paper text-ink border-t-\[6px\] border-copper /)
  // One line, then the copper button to /; Try again (outlined) only when saving failed.
  assert.match(page, />\{confirmSaid\(phase, name, C\)\}<\/p>/)
  assert.match(page, /<a href="\/" data-confirm-home className=\{`w-full \$\{BTN_PRIMARY\}`\}>\{C\.home\}<\/a>/)
  assert.match(page, /\{phase === 'failed' && \(\s*<button type="button" onClick=\{\(\) => setAgain\(\(n\) => n \+ 1\)\} className=\{`w-full \$\{BTN_SECONDARY\}/)
  // No old look: no muted side link, no rounded corners, no loose hex.
  assert.ok(!page.includes('text-muted') && !/\brounded/.test(page) && !/#[0-9a-fA-F]{3,6}\b/.test(page))
  assert.match(read('./launch/confirm/page.tsx'), /themeColor: '#0e2240'/)
})

// --- LP1 (Kevin 30 Nov 2026) -------------------------------------------------------------------------------------------

test('the sign-up card is the real form: padel-coach-src\'s SignUpForm, its 18 tick, Turnstile, refusals and events', () => {
  const card = read('./launch-signup.tsx').replace(/\/\/.*$/gm, '')
  assert.match(card, /^'use client'/)
  assert.match(card, /import SignUpForm, \{ type SignUpLook \} from '\.\/_tools\/signup-form'/)
  assert.match(card, /<SignUpForm kind=\{role\} look=\{look\(id\)\} \/>/)
  // No second form here: no form element, no fetch, no Worker address of its own.
  for (const no of ['<form', 'fetch(', 'WORKER', 'signup_sent']) assert.ok(!card.includes(no), `the card has no ${no}`)
  // The module is padel-coach-src's build, untouched: a client module on this site's React.
  const form = read('./_tools/signup-form.js')
  assert.ok(form.startsWith('"use client";'), 'a client module')
  assert.ok(form.includes('Generated by padel-coach-src build/build.mjs from src/coach/SignUpForm.jsx'))
  assert.match(form, /from"react"/)
  assert.ok(!/react\.production|__SECRET_INTERNALS/.test(form), 'no React of its own')
  // Its rules, in the module: the 18 tick, the news tick, the honeypot, Turnstile, the events, the refusals, the closed line.
  for (const k of ['data-signup-adult', 'data-signup-news', 'data-turnstile-box', 'challenges.cloudflare.com/turnstile', 'signup_sent', 'signup_confirmed', 'pd_signup_role',
    "We couldn't send your email. Try again in a minute.", 'This connection has made 30 sign-ups today.', 'Sign-up is closed for now. Try again soon.', "I'm 18 or over"]) {
    assert.ok(form.includes(k), k)
  }
  // Both cards on the page, each its own anchor; the header's Sign up free goes to the first.
  const page = read('./launch-page.tsx')
  assert.match(page, /<SignUpCard id="sign-up" \/>/)
  assert.match(page, /<SignUpCard id="sign-up-again" \/>/)
  // SW1: the header, the phone's menu and the sticky bar all go to the one card.
  assert.match(page, /\nconst SIGN_UP = '#sign-up'\n/)
  assert.match(page, /<SiteHeader signupHref=\{SIGN_UP\} coaches="#for-coaches" prices="#prices" signOut \/>/)
})

test('LAUNCH_HOME is on (LH1): / is the launch page; /preview/launch stays noindex, never in the sitemap', () => {
  // LP1 pinned this to false; LH1 (Kevin 2 Dec 2026) made the launch page the home page, so it pins true. Undo: both
  // lines back to false.
  assert.match(read('./site.ts'), /^export const LAUNCH_HOME: boolean = true$/m)
  const preview = read('./preview/launch/page.tsx')
  assert.match(preview, /robots: \{ index: false, follow: false \}/)
  assert.match(preview, /return <LaunchPage \/>/)
  assert.ok(!read('./sitemap.ts').includes('preview'))
  assert.ok(!read('./robots.ts').includes('preview'))
})

// WCAG 2 contrast, worked out from globals.css's own values.
const hex = (name: string) => { const m = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(read('./globals.css')); assert.ok(m, name); return m![1] }
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
test('the new look\'s colours meet WCAG AA where they carry words', () => {
  assert.equal(hex('navy'), '#0e2240')
  assert.equal(hex('copper'), '#c2551b', 'the brief\'s copper, not darkened: white on it passes')
  const pairs: [string, string, number][] = [['paper', 'copper', 4.5], ['copper', 'paper', 4.5], ['paper', 'navy', 4.5], ['copper-light', 'navy', 4.5], ['copper-light', 'ink', 4.5],
    ['ink', 'paper', 4.5], ['card-muted', 'paper', 4.5], ['navy-muted', 'navy', 4.5], ['error', 'paper', 4.5], ['paper', 'copper-dark', 4.5], ['paper', 'ink', 4.5],
    ['copper', 'navy', 3]]   // the wordmark's PADEL: large bold text
  for (const [fg, bg, need] of pairs) assert.ok(ratio(hex(fg), hex(bg)) >= need, `${fg} on ${bg}: ${ratio(hex(fg), hex(bg)).toFixed(2)}`)
  // Dark: the white bands' words on the dark panel.
  assert.ok(ratio('#ece7e1', '#1c1e21') >= 4.5 && ratio('#f0874a', '#1c1e21') >= 4.5 && ratio('#a4b0b7', '#1c1e21') >= 4.5)
  assert.match(read('./globals.css'), /\[data-launch\] \{ --color-lp-band: #1c1e21;/)
})

test('the shared header, footer and buttons: navy with a copper rule, square buttons; Log in and Sign up free from md up (SW1: a phone has the menu)', () => {
  const parts = read('./site-parts.tsx')
  assert.match(parts, /<header data-site-header className="bg-navy text-paper border-b-4 border-copper">/)
  assert.match(parts, /<span className="text-copper">\{H\.brand\[1\]\}<\/span>/)
  assert.match(parts, /const link = 'hidden md:inline-flex/, 'Tools, For coaches and Research from md up')
  assert.match(parts, /<HeaderAccount back=\{back\} signupHref=\{signupHref\} signOut=\{signOut\} \/>/)
  // SP1: one footer on every page, the launch footer's navy look.
  assert.match(parts, /<footer data-site-footer className=\{`\$\{top\} bg-navy text-navy-muted border-t border-paper\/15`\}>/)
  const account = read('./signed-in-header.tsx')
  assert.match(account, /<a href="\/signin" data-header-login className=\{`ml-auto \$\{BTN_ON_NAVY\}`\}>\{H\.login\}<\/a>/)
  assert.match(account, /<span className="hidden sm:inline-flex"><a href=\{signupHref\} data-header-signup className=\{BTN_PRIMARY\}>\{H\.signup\}<\/a><\/span>/)
  // SW1: both, and the signed-in visitor's name and button, are drawn from md up only, in the header's own row as before.
  assert.equal(account.match(/<span data-header-account className="hidden md:contents">/g)?.length, 2, 'signed in and signed out')
  const ui = read('./ui.ts')
  assert.match(ui, /rounded-none border-2/)
  assert.match(ui, /min-h-11/)
  const header = JSON.parse(read('./_copy/header.json'))
  assert.deepEqual([header.brand, header.tools, header.coaches, header.login, header.signup], [['The', 'Padel', 'Doc'], 'Tools', 'For coaches', 'Log in', 'Sign up free'])
  // Every page with the shared header takes it as it is (no big variant left).
  for (const f of ['./home-page.tsx', './role-page.tsx', './about/page.tsx', './tools/page.tsx']) assert.ok(!/<SiteHeader big/.test(read(f)), f)
  // No rounded buttons left on the pages that had them.
  for (const f of ['./tools/[slug]/page.tsx', './contribute/page.tsx', './launch/confirm/confirm.tsx']) assert.match(read(f), /BTN_(PRIMARY|SECONDARY)/, f)
})

test('the hero photo: AVIF and JPEG at 800, 1350 and 2560 wide, eager and high priority, never lazy', () => {
  for (const w of [800, 1350, 2560]) for (const ext of ['avif', 'jpg']) assert.ok(existsSync(new URL(`../public/images/launch/hero-${w}.${ext}`, import.meta.url)), `${w}.${ext}`)
  const page = read('./launch-page.tsx')
  assert.match(page, /<source type="image\/avif" srcSet=\{set\('avif'\)\} sizes=\{sizes\} \/>/)
  assert.match(page, /fetchPriority="high"/)
  const hero = page.slice(page.indexOf('<section data-hero'), page.indexOf('</section>', page.indexOf('<section data-hero')))
  assert.ok(!hero.includes('loading="lazy"'), 'nothing above the fold is lazy')
})

// LH1 (Kevin 2 Dec 2026): the launch page is the home page, so / carries its own words, not the old home page's.
test('LH1: / has the launch page\'s title, description and share card, no em dashes, indexable and in the sitemap', async () => {
  const { homeMetadata } = await import('./launch.ts')
  assert.deepEqual(copy.meta, {
    title: 'The Padel Doc: the padel platform for coaches and their players',
    description: 'You and your coach on the same page. Your matches, clips and plans in one place. Free for players. Coaches get 28 days free.',
    imageAlt: 'The Padel Doc',
  })
  for (const w of Object.values(copy.meta) as string[]) assert.ok(!/[–—]/.test(w), w)
  assert.ok(copy.meta.description.length <= 160, 'a search result shows it whole')
  const m = homeMetadata(copy.meta)
  assert.deepEqual(m.title, { absolute: copy.meta.title })
  assert.equal(m.alternates.canonical, '/')
  assert.equal(m.openGraph.title, copy.meta.title)
  assert.equal(m.openGraph.description, copy.meta.description)
  assert.deepEqual(m.openGraph.images, [{ url: '/og.png', width: 1200, height: 630, alt: 'The Padel Doc' }])
  assert.equal(m.twitter.description, copy.meta.description)
  assert.ok(!('robots' in m), 'never noindex')
  const page = read('./page.tsx')
  assert.ok(page.includes('export const metadata: Metadata = LAUNCH_HOME ? homeMetadata(launchCopy.meta) : {}'))
  assert.ok(page.includes("if (IS_DEMO) redirect('/signin')"), 'the demo build: / still goes to /signin')
  assert.ok(read('./sitemap.ts').includes("const pages = ['/',"), '/ stays in the sitemap')
})

test('LH1: no tool card or More tools link goes to a page that now lands on the home page', () => {
  const data = read('./tools-data.ts')
  assert.ok(data.includes('launchHome ? tools.filter((t) => !LAUNCH_MOVED.includes(`/tools/${t.slug}`)) : tools'))
  assert.ok(read('./tools/page.tsx').includes('{listedTools().map((t) => ('))
  assert.ok(read('./tools/[slug]/page.tsx').includes('const others = listedTools().filter('))
  // The header's For coaches: the launch page's coaches' band, from every page.
  assert.ok(read('./site-parts.tsx').includes("(launchHome ? '/#for-coaches' : '/coaches')"))
  assert.ok(copy.sections.some((s: { id: string }) => s.id === 'for-coaches'))
})

// LH1b (Kevin 2 Dec 2026): no link on / goes to a page that doesn't exist. Terms is in the copy, hidden until the
// solicitor's Terms page exists; take "hidden" out and this test fails until there is an app/terms page.
test('LH1b: every link on / is to a page that exists; Terms stays hidden until its page does', () => {
  const terms = copy.footer.legal.find((l: { name: string }) => l.name === 'Terms')
  assert.deepEqual([terms.href, terms.hidden], ['/terms', true])
  assert.match(terms._note, /hidden until the solicitor's Terms page exists, Kevin 2 Dec 2026/)
  // SP1: the launch page draws the one footer (site-parts.tsx), which leaves a hidden link out.
  assert.ok(read('./launch-page.tsx').includes('<Footer top="" />') && !read('./launch-page.tsx').includes('<footer'))
  assert.ok(read('./site-parts.tsx').includes('const legal = (launchCopy.footer.legal as FooterLink[]).filter(shown)'))
  assert.ok(read('./site-parts.tsx').includes('const shown = (l: FooterLink) => !l.hidden'))
  // Every link the page draws: the copy's (href, signinHref; hidden ones left out), the shared header's, the sign-up
  // form's own (privacy policy) and the research link.
  const links = new Set<string>()
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk)
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if (o.hidden === true) return
    for (const [k, x] of Object.entries(o)) (k === 'href' || k === 'signinHref') && typeof x === 'string' ? links.add(x) : walk(x)
  }
  walk(copy)
  for (const m of read('./site-parts.tsx').matchAll(/href="(\/[^"]*)"/g)) links.add(m[1])
  for (const m of read('./_tools/signup-form.js').matchAll(/href:"(\/[^"]*)"/g)) links.add(m[1])
  links.add('/research'); links.add('/signin')
  const config = read('../next.config.ts'), netlify = read('../netlify.toml')
  const exists = (href: string): boolean => {
    const path = href.split(/[?#]/)[0]
    if (path === '' || path === '/') return true
    return existsSync(new URL(`.${path}/page.tsx`, import.meta.url)) || existsSync(new URL(`.${path}/route.ts`, import.meta.url)) ||
      config.includes(`source: '${path}', destination`) || netlify.includes(`from = "${path}"`) ||
      existsSync(new URL(`../public${path}/index.html`, import.meta.url)) || existsSync(new URL(`../public${path}`, import.meta.url))
  }
  const internal = [...links].filter((h) => h.startsWith('/'))
  assert.ok(internal.length >= 8, internal.join(' '))
  for (const h of internal) assert.ok(exists(h), `${h} has no page`)
  assert.ok(!exists('/terms'), 'no Terms page yet: when there is one, show the link')
  // Hashes on the page land on a section of it.
  for (const h of [...links].filter((x) => x.startsWith('#'))) assert.ok(read('./launch-page.tsx').includes(`id="${h.slice(1)}"`) || copy.sections.some((s: { id: string }) => s.id === h.slice(1)), h)
})

// SP1 (Kevin 2 Dec 2026): LH1b's check widened to every page. Every internal link any page or shared part draws (an
// href written in a .tsx file, every href in the copy files, each listed tool's button and second link, a post's own
// links in its markdown, the cards to /tools/<slug> and /research/<slug>) goes to a page that exists.
test('SP1: every link on every page is to a page that exists', async () => {
  const { readdirSync } = await import('node:fs')
  const { LAUNCH_HOME, LAUNCH_MOVED } = await import('./site.ts')
  // tools-data.ts imports './site' with no extension, so node can't load it here: its tools read from the text, one
  // block per slug, the moved ones (Box League) left out as listedTools() leaves them out.
  const listed = read('./tools-data.ts').split(/\n {4}slug: '/).slice(1).map((b) => ({
    slug: b.slice(0, b.indexOf("'")),
    hrefs: [...b.matchAll(/href: '(\/[^']*)'/g)].map((m) => m[1]),
  })).filter((t) => !(LAUNCH_HOME && LAUNCH_MOVED.includes(`/tools/${t.slug}`)))
  assert.ok(listed.length >= 7, listed.map((t) => t.slug).join(' '))
  const appDir = new URL('./', import.meta.url)
  const files = (readdirSync(appDir, { recursive: true }) as string[]).map((f) => f.replace(/\\/g, '/'))
  const links = new Map<string, string>()
  const add = (href: string, from: string) => { if (href.startsWith('/') && !href.startsWith('//')) links.set(href, from) }
  for (const f of files.filter((x) => x.endsWith('.tsx') && !x.includes('.test.'))) {
    // A block drawn only while the launch page is not the home page (the footer's Players, Coaches, Clubs) is left out.
    const text = LAUNCH_HOME ? read(`./${f}`).replace(/\{!LAUNCH_HOME && <>[\s\S]*?<\/>\}/g, '') : read(`./${f}`)
    for (const m of text.matchAll(/href=(?:"|\{')(\/[^"'`]*)(?:"|'\})/g)) add(m[1], f)
  }
  const walk = (v: unknown, from: string): void => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, from))
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if (o.hidden === true) return
    for (const [k, x] of Object.entries(o)) (/href$/i.test(k) && typeof x === 'string') ? add(x, from) : walk(x, from)
  }
  for (const f of files.filter((x) => x.startsWith('_copy/') && x.endsWith('.json'))) walk(JSON.parse(read(`./${f}`)), f)
  for (const t of listed) {
    add(`/tools/${t.slug}`, '/tools')
    for (const h of t.hrefs) add(h, `tools-data ${t.slug}`)
  }
  const posts = new URL('../content/research/', import.meta.url)
  const released = readdirSync(posts).filter((f) => f.endsWith('.md') && !/^draft: true$/m.test(readFileSync(new URL(f, posts), 'utf8')))
  for (const f of released) {
    add(`/research/${f.slice(0, -3)}`, '/research')
    for (const m of readFileSync(new URL(f, posts), 'utf8').matchAll(/\]\((\/[^)\s]*)\)/g)) add(m[1], f)
  }
  const config = read('../next.config.ts'), netlify = read('../netlify.toml')
  const toolSlugs = new Set(listed.map((t) => t.slug))
  const postSlugs = new Set(released.map((f) => f.slice(0, -3)))
  const exists = (href: string): boolean => {
    const path = href.split(/[?#]/)[0].replace(/\/$/, '')
    if (path === '') return true
    if (LAUNCH_HOME && LAUNCH_MOVED.includes(path)) return false   // it lands on the home page: no link should go there
    const tool = path.match(/^\/tools\/([\w-]+)$/), post = path.match(/^\/research\/([\w-]+)$/)
    if (tool) return toolSlugs.has(tool[1])
    if (post && post[1] !== 'feed.xml' && post[1] !== 'latest.json') return postSlugs.has(post[1])
    return existsSync(new URL(`.${path}/page.tsx`, import.meta.url)) || existsSync(new URL(`.${path}/route.ts`, import.meta.url)) ||
      existsSync(new URL(`.${path}/route.tsx`, import.meta.url)) ||
      config.includes(`source: '${path}', destination`) || netlify.includes(`from = "${path}"`) ||
      existsSync(new URL(`../public${path}/index.html`, import.meta.url)) || existsSync(new URL(`../public${path}`, import.meta.url))
  }
  // The old home page and role pages (drawn only while LAUNCH_HOME is off) link to the role pages: those exist.
  const servedOnly = (from: string) => !(LAUNCH_HOME && /^(home-page|home-parts|role-page|proof|reviews-strip|usage-numbers|used-by-strip)\.tsx$|^_copy\/(home|players|coaches|clubs)\.json$/.test(from))
  const checked = [...links].filter(([, from]) => servedOnly(from))
  assert.ok(checked.length >= 30, `${checked.length} links`)
  for (const [h, from] of checked) assert.ok(exists(h), `${h} (from ${from}) has no page`)
  // The one footer's own links, every one of them.
  for (const h of ['/tools', '/research', '/about', '/privacy', '/cookies', '/scoreboard', '/americano', '/balance', '/tactics']) assert.ok(links.has(h) && exists(h), h)
  assert.ok(!exists('/terms'), 'Terms stays hidden until its page exists')
})

test('LH1b: /tools says nothing about box leagues while the launch page is the home page', () => {
  const page = read('./tools/page.tsx')
  assert.match(page, /description: LAUNCH_HOME\n {4}\? 'Every free Padel Doc tool: match tagging and tracking, video analysis, tactics, Americanos, a scoreboard and racket balance\.'/)
})

// IMG1 (Kevin 2 Dec 2026): three photos. coach-phone in For coaches, tagging-laptop in Tag the video (under the words),
// dusk-rally behind Ready when you are under a navy shade.
test('IMG1: the three photos, their files, alt text, lazy loading, phone crops and the closing shade', () => {
  const byId = Object.fromEntries(copy.sections.map((s: { id: string }) => [s.id, s]))
  assert.equal(byId['for-coaches'].photo, 'coach-phone')
  assert.equal(byId['for-coaches'].photoAlt, 'A coach and a player looking at a match on a phone')
  assert.equal(byId.afterwards.photo, 'tagging-laptop')
  assert.equal(byId.afterwards.photoAlt, 'A coach reviewing match video on a laptop courtside')
  assert.equal(copy.closing.photoAlt, 'A doubles rally on a padel court at dusk')
  // AVIF and JPG at 800, 1350 and the source width (each under 2560), as the hero is.
  const widths: Record<string, number[]> = { 'coach-phone': [800, 1350, 1448], 'tagging-laptop': [800, 1350, 1672], 'dusk-rally': [800, 1350, 1672] }
  for (const [name, ws] of Object.entries(widths)) {
    for (const w of ws) for (const ext of ['avif', 'jpg']) {
      const f = new URL(`../public/images/launch/${name}-${w}.${ext}`, import.meta.url)
      assert.ok(existsSync(f), `${name}-${w}.${ext}`)
      // No metadata: no EXIF block in either kind, no XMP packet.
      const bytes = readFileSync(f)
      assert.equal(bytes.includes('Exif'), false, `${name}-${w}.${ext}: Exif`)
      assert.equal(bytes.includes('<x:xmpmeta'), false, `${name}-${w}.${ext}: XMP`)
    }
  }
  const src = read('./launch-page.tsx')
  // HP1 (Kevin 15 Dec 2026): the courtside laptop photo is no longer drawn on the page (its files and its words in the
  // copy stay, checked above); the page draws the other two.
  for (const [name, ws] of Object.entries(widths).filter(([n]) => n !== 'tagging-laptop')) assert.ok(src.includes(`'${name}': { widths: [${ws.join(', ')}]`), name)
  assert.ok(!src.includes("'tagging-laptop'"), 'not drawn')
  // Lazy, with sizes; the focal points that keep faces and the ball in a phone's crop.
  assert.match(src, /sizes=\{COLUMN_SIZES\} alt=\{alt\} width=\{p\.width\} height=\{p\.height\}\s*loading="lazy"/)
  assert.match(src, /sizes="100vw" alt=\{copy\.closing\.photoAlt\}[\s\S]{0,200}loading="lazy"/)
  assert.ok(src.includes("focus: 'object-[50%_30%]'") && src.includes("focus: 'object-[68%_35%]'"))
  // The shade: white words 4.5:1 or better even over a pure white pixel of the photo.
  assert.match(src, /data-photo-shade className="absolute inset-0 bg-navy\/75"/)
  const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const L = (c: number[]) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
  const shaded = [14, 34, 64].map((n) => 0.75 * n + 0.25 * 255)
  assert.ok((1 + 0.05) / (L(shaded) + 0.05) >= 4.5)
})

// --- SW1 (Kevin 4 Dec 2026): the website on a phone ----------------------------------------------------------------
// Below md only: a menu button and a full-screen menu, the price cards as one row you swipe, what coaches get under
// it, and a sticky Sign up free. From md up the site is as it was, but for the struck later price on the coaches' card.

const header = JSON.parse(read('./_copy/header.json'))
const code = (f: string) => read(f).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\/.*$/gm, '')

test('SW1: the header on a phone is the wordmark and one 44 px menu button, named, with an SVG icon', () => {
  assert.deepEqual([header.menu, header.close, header.prices, header.built], ['Menu', 'Close menu', 'Prices', "Built by Dr Kevin O'Brien"])
  const menu = code('./site-menu.tsx')
  assert.match(menu, /^'use client'/)
  assert.match(menu, /<button ref=\{button\} type="button" data-menu-button aria-label=\{open \? H\.close : H\.menu\} aria-expanded=\{open\} aria-controls=\{ID\} onClick=\{toggle\}/)
  assert.match(menu, /className="md:hidden ml-auto -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center text-paper /, '44 px each way, a phone only, white on navy')
  assert.match(menu, /\{open \? <Cross \/> : <Bars \/>\}/)
  // Icons are inline SVG, never a text character, and hidden from a screen reader (the button has the name).
  assert.equal(menu.match(/<svg aria-hidden="true"/g)?.length, 3, 'the bars, the cross and the chevron')
  assert.ok(!/[☰≡✕×›»]/.test(menu), 'no text character for an icon')
  // The header itself is untouched: its height, colours and copper rule, and the desktop links from md.
  const parts = read('./site-parts.tsx')
  assert.match(parts, /<header data-site-header className="bg-navy text-paper border-b-4 border-copper">/)
  assert.match(parts, /<div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center gap-4 lg:gap-7">/)
  assert.match(parts, /<HeaderAccount back=\{back\} signupHref=\{signupHref\} signOut=\{signOut\} \/>\s*\{\/\*[^*]*\*\/\}\s*<SiteMenu rows=\{rows\} signupHref=\{signupHref\} back=\{back\} signOut=\{signOut\} \/>/)
})

test('SW1: the menu\'s four rows go where the desktop header\'s links go; Prices to the Prices band', async () => {
  const { menuRows, pricesHref } = await import('./phone.ts')
  const words = { tools: header.tools, coaches: header.coaches, prices: header.prices, research: 'Research' }
  // On the launch page: its own bands. On any other page: the home page's.
  assert.deepEqual(menuRows(words, { coaches: '#for-coaches', prices: '#prices', research: '/research' }), [
    { id: 'tools', label: 'Tools', href: '/tools' },
    { id: 'coaches', label: 'For coaches', href: '#for-coaches' },
    { id: 'prices', label: 'Prices', href: '#prices' },
    { id: 'research', label: 'Research', href: '/research' },
  ])
  assert.deepEqual(menuRows(words, { coaches: '/#for-coaches', prices: pricesHref(true), research: '/research' }).map((r) => r.href), ['/tools', '/#for-coaches', '/#prices', '/research'])
  assert.equal(pricesHref(false), '/preview/launch#prices', 'while the launch page is not the home page')
  assert.equal(pricesHref(true, true, 'https://thepadeldoc.com'), 'https://thepadeldoc.com/#prices', 'the demo build has no launch page')
  assert.equal(JSON.parse(read('./_copy/research.json')).nav, 'Research')
  const parts = read('./site-parts.tsx')
  assert.ok(parts.includes("const rows = menuRows({ tools: H.tools, coaches: H.coaches, prices: H.prices, research: research.label }, { coaches, prices, research: research.href })"))
  assert.ok(parts.includes('prices = pricesHref(LAUNCH_HOME, IS_DEMO, MAIN_SITE)'))
  // The desktop's own links, the same three addresses.
  assert.match(parts, /<a href="\/tools" className=\{link\}>\{H\.tools\}<\/a>\s*<a href=\{coaches\} className=\{link\}>\{H\.coaches\}<\/a>\s*<a href=\{research\.href\} className=\{link\}>\{research\.label\}<\/a>/)
  // The band is there to land on, clear of the header.
  assert.match(read('./launch-page.tsx'), /<section id="prices" data-band="prices" aria-labelledby="prices-title" className="[^"]*scroll-mt-16"/)
  // Each row: 64 px or more, 20 px words, a hairline under it, a chevron; a tap closes the menu.
  const menu = code('./site-menu.tsx')
  assert.match(menu, /<li key=\{r\.id\} className="border-b border-edge">\s*<a href=\{r\.href\} data-menu-row=\{r\.id\} onClick=\{\(\) => close\(false\)\}\s*className="pd-press flex min-h-16 items-center justify-between gap-4 px-5 text-xl font-semibold /)
  assert.match(menu, /\{r\.label\}<Chevron \/>/)
})

test('SW1: the menu\'s buttons, signed out and signed in', () => {
  const menu = code('./site-menu.tsx')
  // Signed out: Sign up free (the shared primary button) to where the header's goes, then Log in (the shared secondary
  // button), each 52 px and the full width.
  assert.match(menu, /<a href=\{signupHref\} data-menu-signup onClick=\{\(\) => close\(false\)\} className=\{`\$\{BTN_PRIMARY\} \$\{BTN_TALL\}`\}>\{H\.signup\}<\/a>\s*<a href="\/signin" data-menu-login className=\{`\$\{BTN_SECONDARY\} \$\{BTN_TALL\}`\}>\{H\.login\}<\/a>/)
  assert.match(read('./ui.ts'), /export const BTN_TALL = 'h-\[52px\] w-full'/)
  assert.match(read('./signed-in-header.tsx'), /<a href="\/signin" data-header-login /, 'Log in goes where the header\'s does')
  // Signed in: their name and their one button, as the desktop header's (the same words, the same place), and no
  // Sign up free or Log in.
  assert.match(menu, /const home = who\.phase === 'in' \? HOME\[who\.role\] : null/)
  assert.match(menu, /\{home \? \(\s*<>\s*\{who\.phase === 'in' && who\.name && <p data-menu-name [^>]*>\{who\.name\}<\/p>\}\s*<a href=\{home\.href\} data-menu-home className=\{`\$\{BTN_PRIMARY\} \$\{BTN_TALL\}`\}>\{back \|\| home\.label\}<\/a>\s*\{signOut && <button type="button" data-menu-signout disabled=\{leaving\.busy\} onClick=\{leaving\.out\} className=\{`\$\{BTN_SECONDARY\} \$\{BTN_TALL\} disabled:opacity-60`\}>\{H\.signout\}<\/button>\}\s*<\/>\s*\) : who\.phase === 'out' \? \(/)
  assert.match(read('./signed-in-header.tsx'), /<a href=\{home\.href\} className=\{`[^`]*\$\{BTN_PRIMARY\}`\}>\{back \|\| home\.label\}<\/a>/)
  assert.match(menu, /import \{ useWho, useSignOut \} from '\.\/signed-in-header'/)
  assert.match(read('./signed-in-header.tsx'), /export function useWho\(\): Who \{/)
  // Last, one small centred line, whoever it is. The buttons are pinned to the bottom, above the phone's own bar.
  assert.match(menu, /<p data-menu-built className="text-center text-\[13px\] leading-snug text-muted">\{H\.built\}<\/p>/)
  assert.match(menu, /<div data-menu-foot className="mt-auto grid gap-3 px-4 pt-8 pb-\[calc\(1rem\+env\(safe-area-inset-bottom\)\)\]">/)
})

test('SW1: the open menu covers the screen under the header, holds the page still and keeps focus inside', async () => {
  const { trapStep, MD, MENU_EVENT } = await import('./phone.ts')
  assert.equal(MD, 768)
  const menu = code('./site-menu.tsx')
  assert.match(menu, /<div id=\{ID\} ref=\{panel\} data-site-menu data-open=\{open\} data-pop=\{open \? 'tr' : undefined\} style=\{\{ top \}\}\s*className="sw-menu md:hidden fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-panel text-text">/)
  assert.ok(menu.includes("header.getBoundingClientRect().bottom"), 'under the header, wherever the page is scrolled to')
  // The page behind: no scroll, no focus, no tap.
  assert.ok(menu.includes("root.style.overflow = 'hidden'") && menu.includes('root.style.overflow = overflow'))
  assert.ok(menu.includes("behind.forEach((el) => el.setAttribute('inert', ''))") && menu.includes("behind.forEach((el) => el.removeAttribute('inert'))"))
  // Focus goes in, Esc closes and gives the button focus back, a widened window closes it.
  assert.ok(menu.includes('panel.current?.querySelector<HTMLElement>(STOPS)?.focus()'))
  assert.ok(menu.includes("if (e.key === 'Escape') { e.preventDefault(); close(true); return }"))
  assert.ok(menu.includes('if (refocus) button.current?.focus()'))
  assert.ok(menu.includes('window.matchMedia(`(min-width: ${MD}px)`)') && menu.includes('if (wide.matches) close(false)'))
  assert.ok(menu.includes(`window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: true }))`) && MENU_EVENT === 'pd:menu')
  // Tab: seven stops signed out (the close button, four rows, two buttons). Round from the last to the first and back.
  assert.equal(trapStep(7, 6, false), 0)
  assert.equal(trapStep(7, 0, true), 6)
  for (const at of [0, 1, 5]) assert.equal(trapStep(7, at, false), null, 'the browser\'s own next stop is inside')
  for (const at of [1, 3, 6]) assert.equal(trapStep(7, at, true), null)
  assert.equal(trapStep(7, -1, false), 0, 'focus that got out comes back in')
  assert.equal(trapStep(7, -1, true), 6)
  assert.equal(trapStep(0, -1, false), null)
  // Hidden, it is out of the page for taps, focus and screen readers. Since MO1b it opens as the tools' menus do (from
  // its button, top right, site-motion.css) and shuts at once; the sticky Sign up free keeps the 150 ms fade.
  const css = read('./globals.css')
  assert.match(css, /\.sw-menu \{ visibility: hidden; \}\n\.sw-menu\[data-open="true"\] \{ visibility: visible; \}/)
  assert.match(css, /\.sw-fade \{ opacity: 0; visibility: hidden; transition: opacity 150ms linear, visibility 0s linear 150ms; \}/)
  assert.match(css, /\.sw-fade\[data-open="true"\] \{ opacity: 1; visibility: visible; transition: opacity 150ms linear; \}/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.sw-fade, \.sw-fade\[data-open="true"\] \{ transition: none; \} \}/)
})

// DP1b (Kevin 12 Dec 2026): a click or tap outside the phone menu shuts it, as its button does.
test('DP1b: a click outside the open phone menu shuts it; a row, a button and its words do not', async () => {
  const { clickShutsMenu } = await import('./phone.ts')
  assert.equal(clickShutsMenu({ inPanel: false, onButton: false, onControl: false }), true, 'the header beside the button')
  assert.equal(clickShutsMenu({ inPanel: false, onButton: true, onControl: false }), false, 'the button shuts it itself')
  assert.equal(clickShutsMenu({ inPanel: true, onButton: false, onControl: false }), true, 'the menu\'s blank space')
  assert.equal(clickShutsMenu({ inPanel: true, onButton: false, onControl: true }), false, 'a row, a button or its words')
  const menu = code('./site-menu.tsx')
  assert.ok(menu.includes("if (clickShutsMenu({ inPanel, onButton: !!button.current?.contains(t), onControl: inPanel && !!t.closest('a, button, p') })) close(true)"))
  // The click, not the press (a scroll that starts on the blank space must not shut it), heard before the page's own.
  assert.ok(menu.includes("document.addEventListener('click', onClick, true)") && menu.includes("document.removeEventListener('click', onClick, true)"))
  assert.ok(!menu.includes("addEventListener('pointerdown'"))
})

// MO1b (Kevin 11 Dec 2026): the press and the menus from padel-coach-src's motion rules, on every page; never the rise.
test('MO1b: every page has the tools\' press and menus, from padel-coach-src (app/_tools/site-motion.css)', async () => {
  const layout = code('./layout.tsx')
  assert.match(layout, /import '\.\/globals\.css'\s*import '\.\/_tools\/site-motion\.css'/, 'after the site\'s own CSS')
  const motion = read('./_tools/site-motion.css')
  assert.ok(motion.startsWith('/* Generated by padel-coach-src build/build.mjs from src/components/motion.js SITE_MOTION_CSS (MO1b).'))
  assert.ok(motion.includes(':where(button,[role=button],[role=menuitem],[role=tab],[data-press],.pd-press)'), 'buttons, and the links drawn as buttons')
  assert.ok(motion.includes(':active{transform:scale(.96)}') && motion.includes('[data-pop]{animation:pd-pop 200ms cubic-bezier(.2,.8,.2,1) backwards}'))
  assert.ok(!/pd-rise|data-rise-list|pd-up|pd-fade/.test(motion), 'no rise, sheet or fade on the website')
  assert.ok(motion.includes('@media (prefers-reduced-motion:no-preference){') && motion.includes('@media (prefers-reduced-motion:reduce){[data-pop]{animation:none!important}}'))
  // The press reaches the site's buttons and the tool cards (links), and the menu's rows.
  const { PRESS, BTN_PRIMARY, BTN_SECONDARY, BTN_ON_NAVY, TOOL_CARD } = await import('./ui.ts')
  assert.equal(PRESS, 'pd-press')
  for (const c of [BTN_PRIMARY, BTN_SECONDARY, BTN_ON_NAVY, TOOL_CARD]) assert.ok(c.split(' ').includes(PRESS), c)
  assert.ok(code('./site-menu.tsx').includes('className="pd-press flex min-h-16 items-center'))
})

test('SW1: the three price cards are one row you swipe on a phone: Players, Coaches, Clubs, opening on Coaches', async () => {
  const { OPEN_ON, centreLeft, nearestCard } = await import('./phone.ts')
  assert.deepEqual(copy.prices.cards.map((c: { id: string }) => c.id), ['players', 'coaches', 'clubs'])
  assert.equal(copy.prices.cards[OPEN_ON].id, 'coaches')
  assert.equal(copy.prices.swipe, 'Swipe for players, coaches and clubs.')
  const cards = code('./launch-prices.tsx')
  assert.match(cards, /<p data-price-swipe className="md:hidden [^"]*">\{P\.swipe\}<\/p>\s*<ul ref=\{row\} data-price-row className="sw-swipe relative mt-4 md:mt-10 md:grid md:gap-6 md:grid-cols-3">/)
  assert.match(read('./launch-page.tsx'), /<PriceCards \/>/)
  // CSS scroll-snap and nothing else: below md only, 77% of the screen (280 to 340 px), 12 px between, each card to
  // the middle, the row's own bar hidden.
  const css = read('./globals.css')
  const phone = css.slice(css.indexOf('@media (width < 48rem) {\n  .sw-swipe'))
  assert.ok(phone.startsWith('@media (width < 48rem)'), 'below md only')
  for (const rule of ['--sw-card: clamp(280px, 77vw, 340px);', 'display: flex; gap: 12px;', 'overflow-x: auto;', 'scroll-snap-type: x mandatory;', 'scrollbar-width: none;',
    '.sw-swipe::-webkit-scrollbar { display: none; }', '.sw-swipe > li { flex: 0 0 var(--sw-card); scroll-snap-align: center; }']) assert.ok(phone.includes(rule), rule)
  assert.ok(!/from ['"](?!react|\.\/)/.test(cards), 'no library')
  // Opening on Coaches: the row's own scrollLeft, set before the page is drawn; never scrollIntoView (it moves the page).
  assert.ok(cards.includes('<script dangerouslySetInnerHTML={{ __html: OPEN }} />'))
  assert.ok(cards.includes('r.scrollLeft=c.offsetLeft-(r.clientWidth-c.offsetWidth)/2') && !cards.includes('scrollIntoView'))
  // The maths, at 390 wide: cards of 300 with 12 between, 45 px either side of the first and the last.
  const at390 = [{ left: 45, width: 300 }, { left: 357, width: 300 }, { left: 669, width: 300 }]
  assert.deepEqual(at390.map((c) => centreLeft(c.left, c.width, 390)), [0, 312, 624])
  assert.deepEqual([0, 100, 157, 312, 500, 624].map((x) => nearestCard(at390, x, 390)), [0, 0, 1, 1, 2, 2])
})

test('SW1: three dots under the row, worked from the scroll position: buttons with names, 44 px, the current one marked', () => {
  const cards = code('./launch-prices.tsx')
  assert.equal(copy.prices.show, 'Show the {name} price')
  assert.deepEqual(copy.prices.cards.map((c: { name: string }) => withName(copy.prices.show, c.name)), ['Show the Players price', 'Show the Coaches price', 'Show the Clubs price'])
  assert.match(cards, /<button key=\{c\.id\} type="button" data-price-dot=\{c\.id\} aria-label=\{withName\(P\.show, c\.name\)\} aria-current=\{i === at \? 'true' : undefined\} onClick=\{\(\) => show\(i\)\}\s*className="inline-flex h-11 w-11 items-center justify-center /)
  // The current one a short copper bar, the others grey (copper-light and light grey on the dark panel).
  assert.match(cards, /<span aria-hidden="true" className=\{i === at \? 'block h-2 w-5 bg-lp-kicker' : 'block h-2 w-2 bg-lp-muted'\} \/>/)
  assert.match(cards, /<div data-price-dots className="md:hidden /)
  // From a scroll listener, never from touch events; a dot scrolls the row itself, at once for less motion.
  assert.ok(cards.includes("r.addEventListener('scroll', onScroll, { passive: true })") && cards.includes('setAt(nearestCard('))
  assert.ok(!/touch(start|move|end)|pointer(down|move|up)/i.test(cards))
  assert.ok(cards.includes("r.scrollTo({ left: centreLeft(c.offsetLeft, c.offsetWidth, r.clientWidth), behavior: calm ? 'auto' : 'smooth' })"))
  assert.ok(cards.includes("window.matchMedia('(prefers-reduced-motion: reduce)').matches"))
})

test('SW1: the coaches\' card: the later price struck through before the founding one at every width, said in words, its after-100 line beside it', () => {
  const cards = code('./launch-prices.tsx')
  const coach = copy.prices.cards[1]
  assert.deepEqual([coach.later, coach.big, coach.laterSaid, coach.small], ['€29', '€10 a month', '€29 a month after the first 100 coaches.', 'After the first 100: €29 a month or €290 a year.'])
  // The strike is drawn at every width (no md: or max-md: on its being there), hidden from a screen reader, which is
  // read the hidden line instead: a strike alone is no cue.
  assert.match(cards, /\{c\.later && <s aria-hidden="true" data-price-later className=\{`[^`]*`\}>\{c\.later\}<\/s>\}\s*<span className="whitespace-nowrap">\{c\.big\}<\/span>\s*\{c\.laterSaid && <span data-price-later-said className="sr-only">\{c\.laterSaid\}<\/span>\}/)
  // The later price is never shown as a past one: the card's own after-100 line is drawn wherever the strike is.
  assert.match(cards, /\{c\.small && <p data-price-small className=\{`mt-3 text-sm leading-relaxed text-lp-muted /)
  assert.ok(!('was' in coach) && !/\bwas\b/i.test(JSON.stringify(coach)), 'no word says it was the price')
  // On a phone it is the navy card with the copper button; from md up it is white, as it was. Players and Clubs white.
  assert.ok(cards.includes("const navy = c.id === 'coaches'"))
  assert.ok(cards.includes("${navy ? 'max-md:border-navy max-md:bg-navy max-md:text-paper' : ''}"))
  assert.ok(cards.includes("${navy ? 'max-md:text-copper-light' : ''}") && cards.includes("${navy ? 'max-md:text-navy-muted' : ''}"))
  assert.match(cards, /\{c\.button && c\.href && <div className="mt-auto pt-6"><a href=\{c\.href\} data-price-signup className=\{BTN_PRIMARY\}>\{c\.button\}<\/a><\/div>\}/)
  assert.equal(coach.href, '/coach/join', 'where it went before')
  // Players: a Sign up free of its own on a phone only (the shared secondary button), to the sign-up card with
  // "I'm a player" picked. Clubs has none.
  assert.match(cards, /<div className="mt-auto pt-6 md:hidden"><a href=\{c\.phoneHref\} data-price-player onClick=\{\(\) => pick\('player'\)\} className=\{BTN_SECONDARY\}>\{c\.phoneButton\}<\/a><\/div>/)
  assert.ok(cards.includes('window.dispatchEvent(new CustomEvent(ROLE_EVENT, { detail: role }))'))
  const card = read('./launch-signup.tsx')
  assert.ok(card.includes("if (r === 'player' || r === 'coach') setRole(r)") && card.includes('window.addEventListener(ROLE_EVENT, onRole)'))
  const clubs = copy.prices.cards[2]
  assert.ok(!('button' in clubs) && !('phoneButton' in clubs))
})

test('SW1: Coaches get, under the dots on a phone: the label, the bold line, six lines with a tick each', () => {
  assert.deepEqual(copy.prices.get, {
    label: 'Coaches get',
    bold: "Every feature that's live, from the day you sign up.",
    lines: ['Your players, in one place', 'Tracker', 'Tagger', 'Analyser', 'Tactics Board', 'Balance'],
  })
  const page = code('./launch-page.tsx')
  const at = page.indexOf('<div data-coaches-get className="md:hidden mt-6">')
  assert.ok(at > page.indexOf('<PriceCards />'), 'a phone only, under the cards and their dots')
  const block = page.slice(at, page.indexOf('</section>', at))
  assert.match(block, /<h3 className=\{`\$\{kicker\} text-lp-kicker`\}>\{GET\.label\}<\/h3>\s*<p className="mt-2 text-lg font-bold leading-snug">\{GET\.bold\}<\/p>/)
  // One line each, 44 px or more, a hairline between, a copper tick (SVG, hidden from a screen reader) before each.
  assert.match(block, /<ul className="mt-3 divide-y divide-edge border-y border-edge">\s*\{GET\.lines\.map\(\(l\) => \(\s*<li key=\{l\} className="flex min-h-11 items-center gap-3 py-2 text-base">\s*<svg aria-hidden="true" [^>]*className="shrink-0 text-lp-kicker">/)
  // The after-100 line: on the coaches' card (LP2's own), on a phone too, so it is on the same screen as the struck
  // price. One of the two, not both: it is not said again under the list.
  assert.equal(JSON.stringify(copy.prices).match(/After the first 100/g)?.length, 1)
  assert.ok(!block.includes('small') && !block.includes('after'))
})

test('SW1: the sticky Sign up free: a phone only, the launch page only, and when it hides', async () => {
  const { stickyShown, isField } = await import('./phone.ts')
  assert.deepEqual(copy.sticky, { _about: copy.sticky._about, button: 'Sign up free', line: 'Coaches: 28 days free, no card' })
  const bar = code('./launch-sticky.tsx')
  // White (the dark panel in dark), fixed to the bottom, a hairline on top and a soft shadow; the shared primary
  // button, 52 px and full width inside 16 px; one centred 13 px line; the phone's own bar in its bottom padding.
  assert.match(bar, /<div data-sticky-signup data-open=\{show\}\s*className="sw-fade md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-lp-band text-lp-text px-4 pt-3 pb-\[calc\(0\.75rem\+env\(safe-area-inset-bottom\)\)\] shadow-\[/)
  assert.match(bar, /<a href=\{href\} data-sticky-button className=\{`\$\{BTN_PRIMARY\} \$\{BTN_TALL\}`\}>\{S\.button\}<\/a>\s*<p className="mt-1\.5 text-center text-\[13px\] leading-snug text-lp-muted">\{S\.line\}<\/p>/)
  // It goes where the header's Sign up free goes; it is on the launch page (/ and /preview/launch) and no other.
  const page = read('./launch-page.tsx')
  assert.match(page, /<StickySignUp href=\{SIGN_UP\} \/>\s*<\/div>\s*\)\s*\}\s*$/, 'inside the page, after the footer')
  assert.match(page, /<SiteHeader signupHref=\{SIGN_UP\} /)
  for (const f of ['./site-parts.tsx', './role-page.tsx', './home-page.tsx', './tools/page.tsx']) assert.ok(!read(f).includes('StickySignUp'), f)
  // Shown only when all four say so.
  const free = { signedIn: false, cardInView: false, menuOpen: false, fieldFocused: false }
  assert.equal(stickyShown(free), true)
  for (const k of Object.keys(free)) assert.equal(stickyShown({ ...free, [k]: true }), false, `hidden: ${k}`)
  // Signed in, or still finding out: hidden. A sign-up card on screen, either of the two: hidden.
  assert.ok(bar.includes("if (who.phase === 'in') return null") && bar.includes("signedIn: who.phase !== 'out'"))
  assert.ok(bar.includes("document.querySelectorAll('[data-signup-card]').forEach((c) => io.observe(c))") && bar.includes('new IntersectionObserver('))
  assert.match(read('./launch-signup.tsx'), /<section id=\{id\} data-signup-card=\{id\} /)
  assert.ok(bar.includes('useState(true)'), 'drawn hidden until the page has looked')
  // The menu open, or a box you type in with focus (the keyboard is up).
  assert.ok(bar.includes('window.addEventListener(MENU_EVENT, onMenu)') && bar.includes("document.addEventListener('focusin', onIn)"))
  for (const [tag, type] of [['INPUT', 'email'], ['INPUT', 'text'], ['INPUT', null], ['TEXTAREA', null], ['SELECT', null]] as const) assert.equal(isField(tag, type), true, `${tag} ${type}`)
  for (const [tag, type] of [['INPUT', 'checkbox'], ['INPUT', 'radio'], ['INPUT', 'submit'], ['BUTTON', 'button'], ['A', null], ['DIV', null]] as const) assert.equal(isField(tag, type), false, `${tag} ${type}`)
  assert.equal(isField('DIV', null, true), true, 'an editable box')
  // The page's bottom padding: a strip as tall as the bar, after the footer and in its navy, so the bar never covers
  // the footer's last line.
  assert.match(bar, /<div aria-hidden="true" data-sticky-space className="md:hidden bg-navy h-\[calc\(6\.5rem\+env\(safe-area-inset-bottom\)\)\]" \/>/)
})

test('SW1: the new colour pairs read AA, light and dark: 4.5:1 for words, 3:1 for big words and icons', () => {
  const css = read('./globals.css')
  const dark = css.slice(css.indexOf('@media (prefers-color-scheme: dark) {'), css.indexOf('/* The research pages'))
  const lp = (k: string) => { const m = new RegExp(`--color-lp-${k}: (#[0-9a-f]{6})`).exec(dark); assert.ok(m, k); return m![1] }
  const tools = (k: string) => { const m = new RegExp(`--color-${k}: +(#[0-9a-f]{6})`).exec(dark); assert.ok(m, k); return m![1] }
  const pairs: [string, string, string, number][] = [
    // The menu: its words, its small line and the chevron on white, and on the dark panel.
    ['menu words', hex('text'), hex('panel'), 4.5], ['menu small line', hex('muted'), hex('panel'), 4.5],
    ['menu words, dark', tools('text'), tools('panel'), 4.5], ['menu small line, dark', tools('muted'), tools('panel'), 4.5],
    // The menu button on the navy header.
    ['menu button', hex('paper'), hex('navy'), 3],
    // The navy card: its name, its words, its small line and the struck price.
    ['navy card name', hex('copper-light'), hex('navy'), 4.5], ['navy card words', hex('paper'), hex('navy'), 4.5], ['navy card small', hex('navy-muted'), hex('navy'), 4.5],
    // The white cards: the struck price (big words) and the small line; the dots and the tick (icons).
    ['struck price', hex('lp-muted'), hex('lp-band'), 3], ['grey dot', hex('lp-muted'), hex('lp-band'), 3], ['copper dot and tick', hex('lp-kicker'), hex('lp-band'), 3],
    ['the swipe line', hex('lp-muted'), hex('lp-band'), 4.5], ['Coaches get label', hex('lp-kicker'), hex('lp-band'), 4.5], ['sticky line', hex('lp-muted'), hex('lp-band'), 4.5],
    // The same on the dark panel.
    ['grey dot, dark', lp('muted'), lp('band'), 3], ['copper dot and tick, dark', lp('kicker'), lp('band'), 3], ['struck price, dark', lp('muted'), lp('band'), 3],
    ['the swipe line, dark', lp('muted'), lp('band'), 4.5], ['Coaches get label, dark', lp('kicker'), lp('band'), 4.5], ['words, dark', lp('text'), lp('band'), 4.5],
    // The copper button's words, on the bar and in the menu.
    ['copper button', hex('paper'), hex('copper'), 4.5],
  ]
  for (const [what, fg, bg, need] of pairs) assert.ok(ratio(fg, bg) >= need, `${what}: ${fg} on ${bg} is ${ratio(fg, bg).toFixed(2)}, under ${need}`)
})

test('SW1: every new word is in the copy files, with no em dashes and no spaced hyphens', () => {
  const words = JSON.stringify({ header: { ...header, _about: '' }, prices: { ...copy.prices, _phone: '' }, sticky: { ...copy.sticky, _about: '' } })
  assert.ok(!/[–—]/.test(words) && !/ - /.test(words))
  // The site shows the euro sign, as LP2's copy does.
  assert.ok(!/EUR/.test(words) && words.includes('€29') && words.includes('€10 a month'))
  // The components draw the copy's words and hold none: each new one is read from the copy.
  for (const [f, uses] of [['./site-menu.tsx', ['H.menu', 'H.close', 'H.signup', 'H.login', 'H.built', 'r.label']], ['./launch-prices.tsx', ['P.swipe', 'P.show', 'c.later', 'c.laterSaid', 'c.phoneButton']],
    ['./launch-sticky.tsx', ['S.button', 'S.line']], ['./launch-page.tsx', ['GET.label', 'GET.bold', 'GET.lines']]] as const) {
    for (const u of uses) assert.ok(code(f).includes(u), `${f}: ${u}`)
  }
})

// --- WS2 (Kevin 13 Dec 2026, his canvas of the page) ---------------------------------------------------------------------

test('WS2: the new sections\' words, exactly as the brief has them', () => {
  assert.deepEqual(copy.pillars.links.map((l: { name: string; line: string }) => [l.name, l.line]), [
    ['Analyse', 'See every point.'], ['Develop', 'Fix the technique.'], ['Perform', 'Train for padel.'], ['Connect', 'Coach between lessons.']])
  const byId = Object.fromEntries(copy.sections.map((s: { id: string }) => [s.id, s]))
  assert.deepEqual(byId.afterwards.list, ['Tag from YouTube or your own video.', 'Custom tagging templates, built your way.',
    'Filter any moment and play the clips back to back.', 'A coach report and a link for your player.'])
  assert.deepEqual(byId.afterwards.note, { label: 'Playing someone new?', line: 'Got a match of theirs on YouTube? Tag it and find their strengths and weaknesses before you play them.' })
  assert.deepEqual(byId['for-coaches'].more, ["When a player asks \"am I improving?\", you've got the matches and the numbers to answer them. That gets you better buy-in from your players.",
    'Link as many players as you coach. Each one only sees their own page.'])
  assert.equal(byId['for-coaches'].quote, '"Fail to prepare, prepare to fail."')
  assert.deepEqual([copy.perform.kicker, copy.perform.tag, copy.perform.title], ['Perform', 'Coming soon', 'Train for padel, with your coach watching.'])
  assert.deepEqual(copy.perform.items.map((i: { name: string; line: string }) => [i.name, i.line]), [
    ['Gym and on-court plans', 'Built for padel, logged set by set.'], ['Season planning', 'Plan the year in blocks, building to the events that matter.'],
    ['Goal setting', 'Goals you set with your coach, and the steps to get there.'], ['Wellness tracking', 'Sleep, soreness and how you feel, so training fits the day.']])
  assert.deepEqual([copy.players.kicker, copy.players.title, copy.players.button, copy.players.href], ['For players', 'Free for players with a coach.', 'Sign up free', '#sign-up'])
  // PV2b h (Kevin 13 Dec 2026): the player has the final say on every share.
  assert.equal(copy.players.line, "Go through your matches and strokes with your coach(es), see what you're good at and what to work on next. Your clips, your stats and the notes from your coach(es) stay private on your page. Nothing gets shared without your yes.")
  assert.deepEqual([copy.about.kicker, copy.about.title, copy.about.research.kicker, copy.about.research.title, copy.about.research.line, copy.about.research.button, copy.about.research.href],
    ['Who built it', 'Built on the court and in the lab.', 'Research', 'What the research says about padel, in plain words.', 'New every week.', 'Read the research', '/research'])
  assert.deepEqual(copy.value.boxes.map((b: { name: string; line: string; soon?: boolean }) => [b.name, b.line, !!b.soon]), [
    ['A video analysis app', 'Analyser and Tagger do it here.', false], ['A match stats app', 'Score on your phone or your watch.', false],
    ['Notes, clips and plans spread over WhatsApp', 'One page per player, shared with them.', false], ['A gym programming app', 'Coming soon.', true]])
})

test('WS2: the total under What you can stop paying for comes from the Prices block\'s coaches card', () => {
  const coach = copy.prices.cards.find((c: { id: string }) => c.id === 'coaches')
  assert.equal(valueTotal(copy.value.total, coach), 'All here for €29 a month. €10 for the first 100 coaches.')
  // A change to Prices changes it too; a figure that isn't there shows nothing rather than a wrong one.
  assert.equal(valueTotal(copy.value.total, { later: '€35', big: '€12 a month' }), 'All here for €35 a month. €12 for the first 100 coaches.')
  assert.equal(valueTotal(copy.value.total, { later: '€29', big: 'Free' }), '')
  assert.equal(valueTotal(copy.value.total, undefined), '')
  assert.ok(!/€|\bEUR\b/.test(copy.value.total), 'no euro figure written twice')
  // No competitor named: only the kinds of app.
  assert.ok(!/hudl|coach's eye|onform|dartfish|playsight|trainingpeaks|teambuildr|truecoach|sportscode|nacsport|longomatch/i.test(JSON.stringify(copy)))
})

test('WS2: headings in lines, the order of the bands, the pillars\' links, and the buttons', () => {
  assert.deepEqual(linesOf('Technical analysis of strokes.\nFrame by frame.'), ['Technical analysis of strokes.', 'Frame by frame.'])
  assert.deepEqual(linesOf('One line.'), ['One line.'])
  const src = read('./launch-page.tsx')
  const at = (s: string) => { const i = src.indexOf(s); assert.ok(i > 0, s); return i }
  const order = ['<section data-hero', '<nav data-pillars', '<Feature s={S[0]}', '<Feature s={S[1]}', '<Feature s={S[2]}', 'data-band="perform"', 'data-band="copper"',
    'data-band="players"', 'data-band="about"', 'data-band="soon"', 'data-band="value"', 'data-band="prices"', 'data-band="closing"']
  for (let i = 1; i < order.length; i++) assert.ok(at(order[i - 1]) < at(order[i]), `${order[i - 1]} before ${order[i]}`)
  // Each pillar goes to a section on the page.
  const ids = new Set([...copy.sections.map((s: { id: string }) => s.id), copy.perform.id])
  for (const l of copy.pillars.links) assert.ok(ids.has(l.to), l.to)
  assert.deepEqual(copy.pillars.links.map((l: { to: string }) => l.to), ['during', 'any-shot', 'perform', 'for-coaches'])
  // HP1 (Kevin 15 Dec 2026): 76 and 84 px tall at least (they were 68 and 84).
  assert.match(src, /<a href=\{`#\$\{l\.to\}`\} data-pillar=\{l\.to\} className="flex h-full min-h-\[76px\] [^"]*md:min-h-\[84px\]/)
  // The headline's second line never splits; the break kept at every width. HP1: it is in copper-light.
  assert.match(src, /<span key=\{l\} className=\{i > 0 \? 'block whitespace-nowrap text-copper-light' : 'block'\}>/)
  // Perform's Tell me is Coming soon's own (the same list), in the light look.
  assert.match(src, /<TellMe id=\{P\.tell\.id as 'training'\} name=\{P\.tell\.name\} tone="light" \/>/)
  // Coming soon's band is white since Kevin's pick (13 Dec 2026), so its cards take the light look too.
  assert.match(read('./launch-soon.tsx'), /<TellMe id=\{id\} name=\{name\} tone="light" \/>/)
  // HP1: the bands' space is 52 px on a phone and 80 from md (it was 64 and 96).
  assert.match(read('./launch-page.tsx'), /<section data-band="soon" aria-labelledby="soon-title" className="bg-lp-band text-lp-text py-\[52px\] md:py-20">/)
  // For players: to the hero's card, I'm a player picked (the price card's event).
  assert.match(read('./launch-player.tsx'), /window\.dispatchEvent\(new CustomEvent\(ROLE_EVENT, \{ detail: 'player' \}\)\)/)
  assert.match(read('./launch-signup.tsx'), /window\.addEventListener\(ROLE_EVENT, onRole\)/)
  // Read the research: /research, a page that exists.
  assert.equal(copy.about.research.href, '/research')
  assert.ok(existsSync(new URL('./research/page.tsx', import.meta.url)))
})

test('WS2: the sand bands\' words read AA, light and dark', () => {
  const sand = hex('band'), dark = '#0d0e10'
  for (const [fg, bg, need, what] of [[hex('link'), sand, 4.5, 'small caps line'], [hex('lp-text'), sand, 4.5, 'words'], [hex('lp-muted'), sand, 4.5, 'item lines'],
    ['#f0874a', dark, 4.5, 'small caps line, dark'], ['#ece7e1', dark, 4.5, 'words, dark'], ['#a4b0b7', dark, 4.5, 'item lines, dark'], [hex('paper'), hex('navy'), 4.5, 'the Coming soon tag']] as [string, string, number, string][]) {
    assert.ok(ratio(fg, bg) >= need, `${what}: ${ratio(fg, bg).toFixed(2)}`)
  }
  // text-link is copper-light in dark only on /research (globals.css): on the launch page the sand kicker takes
  // lp-kicker (#f0874a) in dark itself. The walk's axe-core found #a8460f on #0d0e10 before this.
  assert.match(readFileSync(new URL('./launch-page.tsx', import.meta.url), 'utf8'), /sand: \{[^}]*kicker: 'text-link dark:text-lp-kicker'/)
})

// --- HP1 (Kevin 15 Dec 2026, "the pick"): the look of the page; what it does is as it was ------------------------------
// TR1's test (the Tracker's phone and watch sharing a row) went with the two pictures: item 3 draws a panel instead.

const D = copy.samples
const pageSrc = () => code('./launch-page.tsx')
const panelSrc = () => code('./launch-panel.tsx')

test('HP1 words: one new line and the drawn panels\' sample labels, all in the copy file, no real person in any', () => {
  // W1: the one new line, over the two new rows you swipe, on a phone only.
  assert.equal(copy.swipeAll, 'Swipe for all four.')
  // W2: every sample label under the one key, and DEMO in every panel's caption bar (the one Panel draws it).
  assert.equal(D.demo, 'Demo')
  assert.deepEqual(Object.keys(D).filter((k) => !k.startsWith('_')), ['demo', 'hero', 'score', 'tags', 'pose', 'week', 'page'])
  assert.match(panelSrc(), /<span data-panel-demo className="[^"]*text-copper-light">\{detail \? `\$\{D\.demo\} \/ \$\{detail\}` : D\.demo\}<\/span>/)
  assert.equal(panelSrc().match(/<figure\b/g)?.length, 1, 'one shared panel')
  assert.deepEqual([D.score.name, D.score.detail, D.tags.name, D.pose.name, D.week.name, D.week.detail, D.page.name, D.page.detail],
    ['Match Tracker', '00:48:21', 'Match Tagger', 'Analyser', 'Training', 'Week 3 of 6', 'Player page', 'Player A'])
  assert.deepEqual(D.hero, { clip: 'Volley 00:04.12', angle: '106°' })
  // The components hold none of these words.
  const drawn = ['./launch-panel.tsx', './swipe-row.tsx', './launch-page.tsx'].map(code).join('\n')
  for (const w of ['Demo', 'DEMO', 'Team', 'Last 20', 'Squat', 'Sleep', 'Soreness', 'Volley', 'weeks ago', 'This week', 'your coach', 'Swipe for', 'all four', 'Winners', 'Forced', 'Week 3', 'Player A', 'Match T', 'Gym', 'Court', 'Rest']) {
    assert.ok(!drawn.includes(w), `${w} is in the copy file`)
  }
  // Made-up names only, and nothing the page does not already claim: no federation, no real player.
  const said = JSON.stringify({ ...D, _about: '' })
  assert.deepEqual([D.score.teams.map((t: { name: string }) => t.name), D.page.detail], [['Team A', 'Team B'], 'Player A'])
  assert.ok(!/federation|\bFIP\b|\bPFI\b|premier padel|world padel tour/i.test(said))
  assert.ok(!/[–—]/.test(said) && !/ - /.test(said), 'no em dashes, no spaced hyphens')
  // The pick's wrong sample numbers are not here (item 4 and item 5).
  assert.ok(!/Set 01|Frame 084|1st serve|"14"|"08"|"56"|78%/i.test(said))
})

test('HP1 item 1: the hero photo and its pose are one box, cut together, and every joint stays in view on a phone and a laptop', async () => {
  const { HERO_PHOTO, POSE, HERO_CUT, heroWindow, angleArc } = await import('./launch-demo.ts')
  assert.deepEqual(HERO_PHOTO, { width: 2576, height: 1093 })
  const src = pageSrc()
  // One box holds the photo and the drawing, the drawing in the photo's own coordinates.
  const cut = src.slice(src.indexOf('<div data-hero-cut'), src.indexOf('<p aria-hidden="true" data-hero-caption'))
  assert.ok(cut.includes('<picture>') && cut.includes('fetchPriority="high"') && cut.includes('<svg aria-hidden="true" data-hero-pose viewBox={`0 0 ${HERO_PHOTO.width} ${HERO_PHOTO.height}`}'))
  assert.equal(cut.match(/className="absolute inset-0 h-full w-full"/g)?.length, 2, 'the photo and the drawing fill the same box')
  assert.ok(!cut.includes('object-'), 'the box is cut, not the photo alone')
  // The box's cut is launch-demo's: 30% off the left on a phone (7 by 4), 80% off the top from md (2.95 by 1).
  assert.deepEqual(HERO_CUT, { phone: { shape: 7 / 4, x: 0.3 }, wide: { shape: 2.95, y: 0.8 } })
  for (const c of ['left-[30%]', '-translate-x-[30%]', 'aspect-[2576/1093]', 'md:top-[80%]', 'md:-translate-y-[80%]', 'md:w-full', 'md:translate-x-0']) assert.ok(src.includes(c), c)
  assert.match(src, /<div data-hero-photo className="[^"]*aspect-\[7\/4\][^"]*md:aspect-\[2\.95\][^"]*">/)
  // Every joint, with its dot, and the angle label are inside what each cut shows.
  for (const which of ['phone', 'wide'] as const) {
    const w = heroWindow(which)
    for (const [name, [x, y]] of Object.entries(POSE.joints) as [string, [number, number]][]) {
      assert.ok(x - 16 >= w.left && x + 16 <= w.right && y - 16 >= w.top && y + 16 <= w.bottom, `${name} in the ${which} cut`)
    }
    const L = POSE.label
    assert.ok(L.x >= w.left && L.x + L.width <= w.right && L.y >= w.top && L.y + L.height <= w.bottom, `the label in the ${which} cut`)
  }
  assert.deepEqual(Object.keys(POSE.joints), ['backAnkle', 'backKnee', 'hip', 'shoulder', 'elbow', 'wrist', 'frontKnee', 'frontAnkle'])
  for (const [a, b] of POSE.bones) assert.ok(POSE.joints[a] && POSE.joints[b], `${a} to ${b}`)
  assert.match(angleArc(62), /^M[\d.]+ [\d.]+ A62 62 0 0 [01] [\d.]+ [\d.]+$/)
  // The label says the angle the drawing shows at that joint.
  const { angleOf } = await import('./launch-demo.ts')
  assert.equal(`${angleOf()}°`, D.hero.angle)
  // One angle label, the caption top right and the time bar along the foot: drawn, and hidden from a screen reader.
  assert.equal(src.match(/\{D\.hero\.angle\}/g)?.length, 1)
  assert.match(src, /<p aria-hidden="true" data-hero-caption className="absolute right-2 top-2 [^"]*">\{D\.demo\} \/ \{D\.hero\.clip\}<\/p>/)
  assert.match(src, /<span aria-hidden="true" data-hero-time className="absolute inset-x-0 bottom-0 /)
  // The photo keeps its alt; navy ground, no photo behind the words; the card after the photo (a phone's order).
  assert.ok(cut.includes('alt={H.photoAlt}'))
  assert.match(src, /<section data-hero aria-labelledby="hero-title" className="bg-navy text-paper">/)
  assert.ok(src.indexOf('data-hero-line') < src.indexOf('data-hero-photo') && src.indexOf('data-hero-photo') < src.indexOf('<SignUpCard id="sign-up" />'))
})

test('HP1 item 2: the four pillars in one frame, a line between, each with its icon', () => {
  const src = pageSrc()
  assert.match(src, /<ul className="grid grid-cols-2 md:grid-cols-4 border-2 border-lp-line">/)
  for (const l of copy.pillars.links) assert.match(src, new RegExp(`\\n  '?${l.to}'?: 'M[\\dA-Z .]+',`), `${l.to} has an icon`)
  assert.match(src, /<svg aria-hidden="true" viewBox="0 0 32 32" [^>]*><path d=\{PILLAR_ICON\[l\.to\]\} \/><\/svg>/)
})

test('HP1 item 3: the Tracker panel is drawn: its strip has 20 marks, 12 up and 8 down, and says so', async () => {
  const { marksOf, tally } = await import('./launch-demo.ts')
  const marks = marksOf(D.score.points)
  assert.equal(marks.length, 20)
  assert.equal(marks.filter(Boolean).length, 12, '12 up')
  assert.equal(marks.filter((m: boolean) => !m).length, 8, '8 down')
  assert.deepEqual(tally(D.score.points), { won: 12, lost: 8, said: '12 / 8' })
  assert.equal(D.score.last, 'Last 20 points')
  assert.deepEqual(D.score.teams, [{ name: 'Team A', sets: ['6', '3'], game: '40' }, { name: 'Team B', sets: ['4', '2'], game: '30' }])
  assert.deepEqual(tally('1x0 1'), { won: 2, lost: 1, said: '2 / 1' }, 'only the marks count')
  const panel = panelSrc()
  // The count beside the strip is worked out from the same marks; 40 on copper, 30 on navy; up and down, never colour alone.
  assert.ok(panel.includes('<span data-score-tally>{tally(S.points).said}</span>') && panel.includes('{marksOf(S.points).map((won, i) => ('))
  assert.ok(panel.includes("${i === 0 ? 'bg-copper' : 'bg-navy'}") && panel.includes("${won ? '-translate-y-[55%] bg-copper' : 'translate-y-[55%] bg-lp-muted'}"))
  assert.match(panel, /<Panel id="score" name=\{S\.name\} detail=\{S\.detail\} label=\{S\.label\}>/)
  // The phone and watch screenshots are no longer drawn (their files and copy entries stay); the Beta line is.
  const src = pageSrc()
  assert.ok(!/data-shot="(phone|watch)"|ROW_FIT|data-shot-row/.test(src))
  assert.match(src, /<Feature s=\{S\[0\]\} band="white"><ScorePanel \/><\/Feature>/)
})

test('HP1 items 4 and 5: the Tagger and Analyser screenshots in panels, zoomed on a phone, with only what the pictures show', () => {
  const src = pageSrc(), panel = panelSrc()
  assert.match(src, /<Feature s=\{S\[1\]\} band="navy" flip><ShotPanel kind="tags" shot=\{\(S\[1\]\.shots as Shot\[\]\)\[0\]\} look="navy" \/><\/Feature>/)
  assert.match(src, /<Feature s=\{S\[2\]\} band="white"><ShotPanel kind="pose" shot=\{\(S\[2\]\.shots as Shot\[\]\)\[0\]\} \/><\/Feature>/)
  // A phone: the Tagger's left 70% and top 64%; the Analyser's 65% by 64% from 4% in and 6% down. From md: whole.
  assert.ok(panel.includes("tags: { box: 'max-md:aspect-[1120/690]', img: 'max-md:left-0 max-md:top-0 max-md:w-[142.86%]' }"))
  assert.ok(panel.includes("pose: { box: 'max-md:aspect-[1040/640]', img: 'max-md:left-[-5.77%] max-md:top-[-9.375%] max-md:w-[153.85%]' }"))
  assert.ok(Math.abs(100 / 142.86 - 0.7) < 0.001 && Math.abs((690 / 1120) / (1.4286 * 1075 / 1600) - 0.64) < 0.005, 'the Tagger: 70% wide, 64% tall')
  assert.ok(Math.abs(100 / 153.85 - 0.65) < 0.001 && Math.abs(5.77 / 153.85 - 0.0375) < 0.001, 'the Analyser: 65% wide, from just under 4% in')
  assert.match(panel, /<img src=\{shot\.src\} alt=\{shot\.alt\} width=\{shot\.width\} height=\{shot\.height\} loading="lazy" decoding="async"/)
  // TW12 item 10: a screen under 600 px wide gets a smaller copy of each (fewer pixels, the same shape, so the img's
  // width and height still hold its place); from 600 px the file is the one it always was. The img line is unchanged.
  assert.ok(panel.includes("export const SMALL_SHOT = '(max-width: 599px)'"))
  assert.match(panel, /<picture className="contents">\s*\{shot\.small && <source media=\{SMALL_SHOT\} srcSet=\{shot\.small\} \/>\}\s*<img src=\{shot\.src\} /)
  assert.equal(panel.match(/<source\b/g)?.length, 1, 'one source: nothing but the small copy is swapped in')
  for (const i of [1, 2]) {
    const shot = (copy.sections[i].shots as { src: string; small: string; width: number; height: number }[])[0]
    assert.equal(shot.small, shot.src.replace(/\.webp$/, '-1280.webp'))
    const small = readFileSync(new URL(`../public${shot.small}`, import.meta.url)), full = readFileSync(new URL(`../public${shot.src}`, import.meta.url))
    assert.ok(small.length < full.length * 0.6, `${shot.small} is ${small.length} bytes, the original ${full.length}`)
    // A lossy WebP's own header (VP8 at byte 12): its width and height are the 14 bits at bytes 26 and 28.
    assert.equal(small.toString('latin1', 12, 16), 'VP8 ')
    const [w, h] = [small.readUInt16LE(26) & 0x3fff, small.readUInt16LE(28) & 0x3fff]
    assert.equal(w, 1280)
    assert.equal(w * shot.height, h * shot.width, `${shot.small} is ${w} x ${h}: the original's shape exactly`)
  }
  // The numbers under the Tagger's picture are the ones its own Totals show (5 winners, 1 forced, 3 unforced: the
  // nine tagged moments its Play all button counts), not the pick's.
  assert.deepEqual(D.tags.totals, [{ n: '5', name: 'Winners' }, { n: '1', name: 'Forced' }, { n: '3', name: 'Unforced' }])
  assert.equal(D.tags.totals.reduce((a: number, t: { n: string }) => a + Number(t.n), 0), 9)
  // Neither caption says more than DEMO: no set, no frame number the picture does not show.
  assert.ok(!('detail' in D.tags) && !('detail' in D.pose))
  // The courtside laptop photo has left the band; its four lines and the Playing someone new? box stay.
  assert.ok(src.includes('{list && (') && src.includes('{note && (') && !src.includes('photo.photo'))
})

test('HP1 item 6: Perform: Tell me under the heading, a dashed sample week of seven days, three boxes, four dashed cards', () => {
  const src = pageSrc(), panel = panelSrc()
  const band = src.slice(src.indexOf('data-band="perform"'), src.indexOf('data-band="copper"'))
  const order = ['{P.kicker}', '{P.tag}', '{P.title}', '<TellMe id={P.tell.id as \'training\'}', '<WeekPanel />', '<SwipeRow id="perform" hint={copy.swipeAll}', 'data-perform-item']
  for (let i = 1; i < order.length; i++) assert.ok(band.indexOf(order[i - 1]) > 0 && band.indexOf(order[i - 1]) < band.indexOf(order[i]), `${order[i - 1]} before ${order[i]}`)
  assert.deepEqual(D.week.days.map((d: { day: string; does: string[] }) => [d.day, d.does.join('+')]),
    [['M', 'gym'], ['T', 'court'], ['W', 'rest'], ['T', 'gym+court'], ['F', 'rest'], ['S', 'match'], ['S', 'court']])
  assert.deepEqual(D.week.kinds, { gym: 'Gym', court: 'Court', rest: 'Rest', match: 'Match' })
  assert.deepEqual(D.week.stats, [{ n: '3x8', name: 'Squat 40 kg' }, { n: '7.5 h', name: 'Sleep' }, { n: '2/5', name: 'Soreness' }])
  // Gym navy, Court copper, Match blue, Rest a dashed outline; each block has its word; the frame is dashed.
  for (const k of ["gym: 'bg-navy text-paper'", "court: 'bg-copper text-paper'", "match: 'bg-match text-paper'", "rest: 'outline-2 -outline-offset-2 outline-dashed outline-lp-muted text-lp-muted'"]) assert.ok(panel.includes(k), k)
  assert.equal(hex('match'), '#0865c2')
  assert.match(panel, /<Panel id="week" name=\{W\.name\} detail=\{W\.detail\} label=\{W\.label\} dashed>/)
  assert.ok(panel.includes("${dashed ? 'border-dashed' : ''}"))
  assert.ok(src.includes("const DASHED = 'border-2 border-dashed border-lp-muted text-lp-muted'") && band.includes('className={`${DASHED} p-5 md:p-6`}'))
  assert.equal(copy.perform.items.length, 4)
})

test('HP1 item 7: Connect: one drawn panel, white in light and dark, and its three changes are right', async () => {
  const { changeOf } = await import('./launch-demo.ts')
  const G = D.page
  assert.deepEqual([G.then, G.now, G.from, G.note], ['4 weeks ago', 'This week', 'From your coach, last lesson', 'Better on the lob. Stay patient. Before next time: serve to the T, 30 balls.'])
  assert.deepEqual(G.rows.map((r: { name: string; then: number; now: number; unit: string }) => [r.name, `${r.then}${r.unit}`, `${r.now}${r.unit}`, changeOf(r.then, r.now, G)]), [
    ['Volley accuracy', '64%', '81%', 'up 17'], ['Errors per set', '9', '5', 'down 4'], ['First serves in', '61%', '78%', 'up 17']])
  // The sums, from the copy's own numbers.
  assert.deepEqual(G.rows.map((r: { then: number; now: number }) => Math.abs(r.now - r.then)), [81 - 64, 9 - 5, 78 - 61])
  assert.deepEqual([81 - 64, 9 - 5, 78 - 61], [17, 4, 17])
  assert.equal(changeOf(5, 5, G), '')
  const panel = panelSrc(), src = pageSrc()
  assert.ok(panel.includes('{changeOf(r.then, r.now, G)}'), 'worked out, never typed')
  // White with black words whatever the device's theme; the second column on pale sand, its heading in copper-dark.
  assert.ok(panel.includes("white: { box: '[color-scheme:light] border-ink bg-paper text-ink'"))
  assert.match(panel, /<Panel id="page" name=\{G\.name\} detail=\{G\.detail\} label=\{G\.label\} look="white">/)
  assert.ok(panel.includes("${c ? `border-l-2 ${L.line} bg-sand-pale` : ''}") && panel.includes("${c ? 'text-copper-dark' : L.muted}"))
  // The photo and the player-page screenshot have left the band; the quote is still at its foot.
  const band = src.slice(src.indexOf('data-band="copper"'), src.indexOf('data-band="players"'))
  assert.ok(band.includes('<ThenNowPanel />') && !band.includes('<Photo') && !band.includes('shots'))
  assert.ok(band.indexOf('<ThenNowPanel />') < band.indexOf('<p data-quote'))
})

test('HP1 the panels: a drawn panel is role="img" with a plain label and holds nothing to tap or focus', () => {
  const panel = panelSrc()
  assert.match(panel, /<figure data-panel=\{id\} role=\{label \? 'img' : undefined\} aria-label=\{label\} className=\{`border-2 /)
  assert.match(panel, /<figcaption data-panel-bar className=\{`flex items-center justify-between gap-3 border-b-4 border-copper bg-navy [^`]*font-mono text-xs font-medium uppercase [^`]*text-paper`\}>/)
  for (const k of ['score', 'week', 'page']) assert.ok(D[k].label.length > 30 && !/[–—]/.test(D[k].label), k)
  assert.equal(/<a\b|<Link\b|href=|<button\b|onClick|tabIndex|<input\b/.test(panel), false)
  assert.ok(!/^'use client'/.test(read('./launch-panel.tsx')), 'drawn on the server: no script of its own')
})

test('HP1 items 8, 10 and 11: For players has the photo, Coming soon two dashed cards, What you can stop paying for is sand', () => {
  const src = pageSrc()
  const players = src.slice(src.indexOf('data-band="players"'), src.indexOf('data-band="about"'))
  // The words and the button first in the page (a phone), the photo second; from md the photo is on the left.
  assert.ok(players.indexOf('<PlayerSignUp') > 0 && players.indexOf('<PlayerSignUp') < players.indexOf('<Photo name={S[3].photo as PhotoName}'))
  assert.ok(players.includes('<div className="md:order-2">') && players.includes('<div className="md:order-1">'))
  assert.match(read('./launch-soon.tsx'), /<li data-soon-card=\{id\} className="flex flex-col border-2 border-dashed border-lp-muted /)
  assert.match(read('./launch-soon.tsx'), /<ul data-soon className=\{`grid gap-4 sm:gap-6 \$\{S\.names\.length === 2 \? 'md:grid-cols-2'/)
  const value = src.slice(src.indexOf('data-band="value"'), src.indexOf('data-band="prices"'))
  assert.match(src, /<section id="stop-paying" data-band="value" aria-labelledby="value-title" className=\{`\$\{BAND\.sand\.ground\} /)
  assert.ok(value.includes('<SwipeRow id="value" hint={copy.swipeAll}') && value.includes("? `${DASHED} p-5 md:p-6` : 'border-2 border-lp-line p-5 md:p-6'"))
  assert.deepEqual(copy.value.boxes.map((b: { soon?: boolean }) => !!b.soon), [false, false, false, true], 'the fourth is the dashed one')
  assert.ok(value.includes("valueTotal(V.total, copy.prices.cards.find((c) => c.id === 'coaches'))"))
})

test('HP1 the rows you swipe: the price row\'s own way (native scroll, snap, dots from the scroll position), 88% cards, a hint on a phone only', () => {
  const row = code('./swipe-row.tsx')
  assert.match(row, /^'use client'/)
  assert.ok(!/from ['"](?!react|\.\/)/.test(row), 'no library')
  assert.ok(row.includes("import { nearestCard } from './phone'") && row.includes('setAt(nearestCard('), 'the price row\'s own sum')
  assert.ok(row.includes("r.addEventListener('scroll', onScroll, { passive: true })") && !/touch(start|move|end)|pointer(down|move|up)/i.test(row))
  assert.ok(row.includes("behavior: calm ? 'auto' : 'smooth'") && row.includes("window.matchMedia('(prefers-reduced-motion: reduce)').matches") && !row.includes('scrollIntoView'))
  // The hint: a phone only. The dots: a phone only, 44 px buttons named for their cards, the current one marked.
  assert.match(row, /<p data-swipe-hint=\{id\} className="md:hidden [^"]*">\{hint\}<\/p>/)
  assert.match(row, /<div data-swipe-dots=\{id\} className="md:hidden /)
  assert.match(row, /<button key=\{n\} type="button" data-swipe-dot=\{i\} aria-label=\{n\} aria-current=\{i === at \? 'true' : undefined\} onClick=\{\(\) => show\(i\)\}\s*className="inline-flex h-11 w-11 items-center justify-center /)
  assert.match(row, /<span aria-hidden="true" className=\{i === at \? 'block h-2 w-5 bg-lp-kicker' : 'block h-2 w-2 bg-lp-muted'\} \/>/)
  assert.match(row, /<ul ref=\{row\} data-swipe-row=\{id\} className="sw-row relative mt-3 md:mt-0 md:grid md:grid-cols-2 md:gap-4">/)
  // Its CSS: below md only, 88% of the page's column, snapping to the start, its own bar hidden.
  const css = read('./globals.css')
  const phone = css.slice(css.indexOf('@media (width < 48rem) {\n  .sw-row'))
  assert.ok(phone.startsWith('@media (width < 48rem)'), 'below md only')
  for (const rule of ['overflow-x: auto;', 'scroll-snap-type: x mandatory;', 'scrollbar-width: none;', '.sw-row::-webkit-scrollbar { display: none; }',
    '.sw-row > li { flex: 0 0 calc((100vw - 2 * var(--sw-edge)) * 0.88); scroll-snap-align: start; }']) assert.ok(phone.includes(rule), rule)
  // The page has two of them, each with the one hint and its cards' names for the dots; the price row is its own file.
  const src = pageSrc()
  assert.equal(src.match(/<SwipeRow /g)?.length, 2)
  assert.ok(src.includes('names={P.items.map((it) => it.name)}') && src.includes('names={V.boxes.map((x) => x.name)}'))
  assert.ok(!code('./launch-prices.tsx').includes('SwipeRow') && src.includes('<PriceCards />'))
  // The sum at 390 wide: cards of 308 with 12 between, the first 20 px in; the row is 1308 long, so it scrolls 918.
  const at390 = [0, 1, 2, 3].map((i) => ({ left: 20 + i * 320, width: 308 }))
  return import('./phone.ts').then(({ nearestCard }) => assert.deepEqual([0, 100, 170, 320, 640, 918].map((x) => nearestCard(at390, x, 390)), [0, 0, 1, 1, 2, 3]))
})

test('HP1 colours: every new pair that carries words reads AA, light and dark', () => {
  const css = read('./globals.css')
  const dark = css.slice(css.indexOf('@media (prefers-color-scheme: dark) {'), css.indexOf('/* The research pages'))
  const lp = (k: string) => { const m = new RegExp(`--color-lp-${k}: (#[0-9a-f]{6})`).exec(dark); assert.ok(m, k); return m![1] }
  const sandDark = '#0d0e10'
  assert.match(dark, /--color-band: +#0d0e10;/)
  const pairs: [string, string, string, number][] = [
    // The hero: the small caps line and the headline's second line on navy; the caption and the angle label.
    ['hero small caps line and second line', hex('copper-light'), hex('navy'), 4.5], ['hero caption', hex('paper'), hex('navy'), 4.5],
    // A panel's caption bar: the name, and DEMO in copper-light, on navy (the same in dark).
    ['caption name', hex('paper'), hex('navy'), 4.5], ['caption DEMO', hex('copper-light'), hex('navy'), 4.5],
    // The pillars: name, line and icon on white, and on the dark panel.
    ['pillar name', hex('lp-text'), hex('lp-band'), 4.5], ['pillar line', hex('lp-muted'), hex('lp-band'), 4.5], ['pillar icon', hex('lp-kicker'), hex('lp-band'), 3],
    ['pillar name, dark', lp('text'), lp('band'), 4.5], ['pillar line, dark', lp('muted'), lp('band'), 4.5], ['pillar icon, dark', lp('kicker'), lp('band'), 3],
    // The score panel: the game on copper and on navy; the marks (3:1) on the panel.
    ['40 on copper', hex('paper'), hex('copper'), 4.5], ['30 on navy', hex('paper'), hex('navy'), 4.5],
    ['mark up', hex('copper'), hex('lp-band'), 3], ['mark down', hex('lp-muted'), hex('lp-band'), 3], ['mark up, dark', hex('copper'), lp('band'), 3], ['mark down, dark', lp('muted'), lp('band'), 3],
    // The Beta and Coming soon tags: white on copper.
    ['tags', hex('paper'), hex('copper'), 4.5],
    // The Tagger's list on navy: its words and ticks.
    ['list words', hex('paper'), hex('navy'), 4.5], ['list tick', hex('copper-light'), hex('navy'), 3],
    // The week: its blocks' words, the day letters and Rest on the panel, the boxes' small words.
    ['Gym', hex('paper'), hex('navy'), 4.5], ['Court', hex('paper'), hex('copper'), 4.5], ['Match', hex('paper'), hex('match'), 4.5],
    ['Rest and the day letters', hex('lp-muted'), hex('lp-band'), 4.5], ['Rest and the day letters, dark', lp('muted'), lp('band'), 4.5],
    ['the boxes\' numbers', hex('lp-text'), hex('lp-band'), 4.5], ['the boxes\' numbers, dark', lp('text'), lp('band'), 4.5],
    // The dashed cards and the hint on sand, and on near black; the dots there (3:1).
    ['dashed card words', hex('lp-muted'), hex('band'), 4.5], ['dashed card words, dark', lp('muted'), sandDark, 4.5],
    ['card words on sand', hex('lp-text'), hex('band'), 4.5], ['card words on sand, dark', lp('text'), sandDark, 4.5],
    ['dot on sand', hex('lp-muted'), hex('band'), 3], ['current dot on sand', hex('lp-kicker'), hex('band'), 3], ['dot, dark', lp('muted'), sandDark, 3], ['current dot, dark', lp('kicker'), sandDark, 3],
    // The dashed Coming soon cards on white, and on the dark panel.
    ['soon card words', hex('lp-muted'), hex('lp-band'), 4.5], ['soon card words, dark', lp('muted'), lp('band'), 4.5],
    // The player page: white in light and dark. Black and grey words on white and on pale sand, the heading in
    // copper-dark there, the change in green.
    ['page words', hex('ink'), hex('paper'), 4.5], ['page small words', hex('card-muted'), hex('paper'), 4.5],
    ['page words on pale sand', hex('ink'), hex('sand-pale'), 4.5], ['page small words on pale sand', hex('card-muted'), hex('sand-pale'), 4.5],
    ['This week', hex('copper-dark'), hex('sand-pale'), 4.5], ['the change', hex('accent-3'), hex('sand-pale'), 4.5],
  ]
  for (const [what, fg, bg, need] of pairs) assert.ok(ratio(fg, bg) >= need, `${what}: ${fg} on ${bg} is ${ratio(fg, bg).toFixed(2)}, under ${need}`)
  // Copper itself would not do for the small heading on pale sand: that is why it is copper-dark.
  assert.ok(ratio(hex('copper'), hex('sand-pale')) < 4.5)
  // The sample's fixed colours are not ones the dark set changes.
  for (const k of ['match', 'sand-pale', 'navy', 'copper', 'copper-dark', 'copper-light', 'paper', 'ink', 'card-muted', 'accent-3']) assert.ok(!new RegExp(`--color-${k}:`).test(dark), `${k} is the same in dark`)
})
