import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { headlineOf, emailOk, soonBody, withName, SOON_TOPICS } from './launch.ts'

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
const copy = JSON.parse(read('./_copy/launch.json'))

// LP1 (Kevin 30 Nov 2026): the brief's headline is the fifth; the four before it kept, so one number still changes it.
test('the headline is one number to change, and the page is built with LP1\'s, the fifth (30 Nov 2026)', () => {
  assert.equal(copy.headline, 5)
  assert.deepEqual(copy.headlines, [
    'See what really happens in your matches.',
    'Know where your points go.',
    'Your padel, on video and in numbers.',
    'Score your match. Then see why it went that way.',
    'Find out what wins you points.',
  ])
  assert.equal(headlineOf(copy), 'Find out what wins you points.')
  for (const n of [1, 2, 3, 4, 5]) assert.equal(headlineOf({ ...copy, headline: n }), copy.headlines[n - 1])
  // Anything that isn't one of the five: the first, never an empty page.
  for (const bad of [0, 6, 1.5, '2', null, undefined]) assert.equal(headlineOf({ ...copy, headline: bad }), copy.headlines[0])
  assert.equal(headlineOf({}), '')
})

// LP1: the page as Kevin's brief has it, every word pinned (the old role buttons and two rows went with the old look).
test('the whole page, top to bottom, in Kevin\'s words', () => {
  assert.deepEqual(copy.hero, {
    category: 'The padel platform for coaches and their players',
    line: 'From tactics to technique to physical training, with your coach on every part of it.',
    photoAlt: copy.hero.photoAlt,
  })
  assert.ok(copy.hero.photoAlt.length > 20 && !/image of|photo of/i.test(copy.hero.photoAlt), 'a plain alt that says the scene')
  assert.deepEqual([copy.card.title, copy.card.sub, copy.card.player, copy.card.coach, copy.card.send, copy.card.signin],
    ['Sign up free', 'For players and coaches. No card.', "I'm a player", "I'm a coach", 'Sign up free', 'Already in? Log in'])
  assert.deepEqual(copy.sections.map((s: { id: string; kicker: string; title: string; line: string }) => [s.id, s.kicker, s.title, s.line]), [
    ['during', 'During the match', 'Score it on your phone or your watch.', 'Track points, track winners and errors, or just play free and track your effort.'],
    ['afterwards', 'Afterwards', 'Tag the video. See the key factors behind every point.', 'Winners, errors and serves, each tied to the moment in the video. Tap through your winners, or errors by shot type.'],
    ['any-shot', 'Analyser', 'Technical analysis of strokes. Frame by frame.', 'Slow it down, annotate, measure, compare and share. Coach to player, player to coach.'],
    ['for-coaches', 'For coaches', 'Your players, their matches, your notes.', "Link your players, send reviews and clips, and see how they're getting on between lessons."],
  ])
  for (const s of copy.sections) for (const shot of s.shots) {
    assert.ok(shot.alt && shot.width > 0 && shot.height > 0, shot.src)
    assert.ok(existsSync(new URL(`../public${shot.src}`, import.meta.url)), `the picture is in public/: ${shot.src}`)
  }
  assert.equal(copy.credit, "Built by Dr Kevin O'Brien, sport scientist, padel coach and Ireland international.")
  // LP2 (Kevin 1 Dec 2026): Coming soon as three cards, each with Tell me, then "✓ We'll email you".
  assert.deepEqual(copy.soon.names.map((n: { line: string }) => n.line), [
    'Gym and on-court plans built for padel, logged set by set.',
    'Run your coaches, groups and players in one place.',
    'Groups and a feed for your club and your players.',
  ])
  assert.deepEqual([copy.soon.open, copy.soon.send, copy.soon.tick, copy.soon.said], ['Tell me', 'Tell me', '✓', "We'll email you"])
  // LP2: Prices, every price as copy, no VAT wording.
  assert.equal(copy.prices.title, 'Prices')
  assert.deepEqual(copy.prices.cards, [
    { id: 'players', name: 'Players', big: 'Free', line: 'Free with your coach. Free for every player at launch.' },
    { id: 'coaches', name: 'Coaches', big: '€10 a month', line: 'Founding price for the first 100 coaches, kept while you stay subscribed. 28 days free first, no card.',
      small: 'After the first 100: €29 a month or €290 a year.', button: 'Sign up free', href: '/coach/join' },
    { id: 'clubs', name: 'Clubs', big: 'Coming soon', line: 'Leagues, courts and your members in one place.' },
  ])
  assert.ok(!/VAT/i.test(JSON.stringify(copy.prices)))
  assert.deepEqual(copy.closing, { title: 'Ready when you are.', line: 'Free for players. Coaches start with 28 days free, no card.', photoAlt: 'A doubles rally on a padel court at dusk' })
  // The words live in the copy file, not the components.
  const page = (read('./launch-page.tsx') + read('./launch-signup.tsx') + read('./launch-soon.tsx')).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\/.*$/gm, '')
  for (const w of ['Find out what', 'Sign up free', 'Ready when', 'Coming soon', 'Built by', 'Prices', '€', 'Tell me', 'email you', 'Gym and']) assert.ok(!page.includes(w), `${w} is in the copy file`)
  // LP2: the credit is a slim strip straight under the header (this page only), and its old navy band is gone; Prices
  // sits just before Ready when you are.
  const src = read('./launch-page.tsx')
  assert.ok(src.indexOf('<p data-credit') > src.indexOf('<SiteHeader') && src.indexOf('<p data-credit') < src.indexOf('<section data-hero'))
  assert.ok(!src.includes('data-band="credit"'))
  assert.ok(src.indexOf('data-band="soon"') < src.indexOf('data-band="prices"') && src.indexOf('data-band="prices"') < src.indexOf('data-band="closing"'))
  assert.ok(!read('./site-parts.tsx').includes('copy.credit'), 'not site wide')
  assert.equal(copy.soon.label, 'Coming soon')
  assert.deepEqual(copy.soon.names.map((n: { name: string }) => n.name), ['Training', 'Academy', 'Community'])
  assert.deepEqual(copy.soon.names.map((n: { id: string }) => n.id), [...SOON_TOPICS])
  assert.equal(withName(copy.soon.ask, 'Training'), 'Tell me when Training is ready')
  assert.deepEqual(copy.footer.links.map((l: { name: string }) => l.name), ['Scoreboard', 'Americano', 'Balance Calculator', 'Tactics Board'])
  assert.deepEqual(copy.footer.legal.map((l: { name: string }) => l.name), ['Privacy', 'Terms'])
  // No em or en dashes anywhere in the words.
  const words = JSON.stringify({ ...copy, _about: '' })
  assert.ok(!/[–—]/.test(words))
  assert.ok(!/ - /.test(words), "no spaced hyphens (LP2)")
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
  assert.deepEqual(copy.soon.names.map((n: { name: string }) => n.name), ['Training', 'Academy', 'Community'])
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
  assert.match(page, /<SiteHeader signupHref="#sign-up" coaches="#for-coaches" \/>/)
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

test('the shared header, footer and buttons: navy with a copper rule, square buttons, a phone shows the wordmark and Log in', () => {
  const parts = read('./site-parts.tsx')
  assert.match(parts, /<header data-site-header className="bg-navy text-paper border-b-4 border-copper">/)
  assert.match(parts, /<span className="text-copper">\{H\.brand\[1\]\}<\/span>/)
  assert.match(parts, /const link = 'hidden md:inline-flex/, 'Tools, For coaches and Research from md up')
  assert.match(parts, /<HeaderAccount back=\{back\} signupHref=\{signupHref\} \/>/)
  // SP1: one footer on every page, the launch footer's navy look.
  assert.match(parts, /<footer data-site-footer className=\{`\$\{top\} bg-navy text-navy-muted border-t border-paper\/15`\}>/)
  const account = read('./signed-in-header.tsx')
  assert.match(account, /<a href="\/signin" data-header-login className=\{`ml-auto \$\{BTN_ON_NAVY\}`\}>\{H\.login\}<\/a>/)
  assert.match(account, /<span className="hidden sm:inline-flex"><a href=\{signupHref\} data-header-signup className=\{BTN_PRIMARY\}>\{H\.signup\}<\/a><\/span>/)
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
    description: 'Score your matches on your phone or your watch, tag the video and find out what wins you points. Free for players. Coaches start with 28 days free, no card.',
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
  for (const [name, ws] of Object.entries(widths)) assert.ok(src.includes(`'${name}': { widths: [${ws.join(', ')}]`), name)
  // Lazy, with sizes; the focal points that keep faces, the laptop and the ball in a phone's crop.
  assert.match(src, /sizes=\{COLUMN_SIZES\} alt=\{alt\} width=\{p\.width\} height=\{p\.height\}\s*loading="lazy"/)
  assert.match(src, /sizes="100vw" alt=\{copy\.closing\.photoAlt\}[\s\S]{0,200}loading="lazy"/)
  assert.ok(src.includes("focus: 'object-[50%_30%]'") && src.includes("focus: 'object-[40%_50%]'") && src.includes("focus: 'object-[68%_35%]'"))
  // The shade: white words 4.5:1 or better even over a pure white pixel of the photo.
  assert.match(src, /data-photo-shade className="absolute inset-0 bg-navy\/75"/)
  const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const L = (c: number[]) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
  const shaded = [14, 34, 64].map((n) => 0.75 * n + 0.25 * 255)
  assert.ok((1 + 0.05) / (L(shaded) + 0.05) >= 4.5)
})
