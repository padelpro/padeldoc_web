import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// SP1 (Kevin 2 Dec 2026): the site pages in the launch page's look, Stage 2 of the swap-over.
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')

const PAGES = ['./tools/page.tsx', './tools/[slug]/page.tsx', './research/page.tsx', './research/[slug]/page.tsx',
  './about/page.tsx', './privacy/page.tsx', './cookies/page.tsx', './contribute/page.tsx']
// The parts those pages draw (SW1: the phone's menu in the header too), and the demo's privacy notice.
const PARTS = ['./site-parts.tsx', './site-menu.tsx', './ui.ts', './legal/blocks.tsx', './research/latest-card.tsx', './_demo/privacy.tsx']

test('SP1: no rounded corners and none of the old accents on the site pages and their parts', () => {
  for (const f of [...PAGES, ...PARTS]) {
    const s = read(f)
    assert.ok(!/\brounded-(sm|md|lg|xl|2xl|3xl|full|\[)/.test(s) && !/\brounded\b(?!-none)/.test(s), `${f}: rounded`)
    assert.ok(!/\b(text|bg|border|ring)-accent(-2|-3)?\b/.test(s), `${f}: the old accent`)
    assert.ok(!/(?<!&)#[0-9a-fA-F]{3,6}\b/.test(s), `${f}: a loose hex (use a globals.css token)`)
  }
})

test('SP1: every site page is in the one frame (header, page, the one footer) with the copper-bar title', () => {
  for (const f of PAGES) {
    const s = read(f)
    assert.ok(s.includes('<SitePage'), `${f}: SitePage`)
    assert.ok(s.includes('<PageTitle'), `${f}: PageTitle`)
    assert.ok(!s.includes('<Footer') && !s.includes('<SiteHeader'), `${f}: the frame draws them`)
  }
  const parts = read('./site-parts.tsx')
  assert.match(parts, /<span aria-hidden="true" data-title-rule className="mt-5 block h-1\.5 w-20 bg-copper" \/>/)
  assert.match(parts, /<SiteHeader back=\{back\} \/>\s*<div className="flex-1">\{children\}<\/div>\s*<Footer \/>/)
})

test('SP1: the one footer: the free tools, then Research, About, Privacy, Cookies and the email; no credit line (CW4)', () => {
  const parts = read('./site-parts.tsx')
  const footer = parts.slice(parts.indexOf('export function Footer'))
  const order = ['launchCopy.footer.links', 'href="/tools" className={link}>All tools', 'href={research.href}', 'href="/about"', 'legal.map(', 'href="/cookies"', 'href="mailto:hello@padelpro.ie"']
  let at = 0
  for (const o of order) { const i = footer.indexOf(o, at); assert.ok(i > 0, o); at = i }
  // CW4 (Kevin 20 Dec 2026): the credit line went; the pages say who built it.
  assert.ok(!footer.includes('data-footer-credit') && !footer.includes('Free padel tools by'))
  // Players, Coaches and Clubs only while the launch page is not the home page.
  assert.match(footer, /\{!LAUNCH_HOME && <>\s*<a className=\{link\} href="\/players">Players<\/a>/)
  // Every footer link at least 44 px each way.
  assert.match(parts, /\nconst link = 'inline-flex items-center justify-center min-h-11 min-w-11 /)
  const copy = JSON.parse(read('./_copy/launch.json'))
  assert.deepEqual(copy.footer.links.map((l: { href: string }) => l.href), ['/scoreboard', '/americano', '/balance', '/tactics'])
})

test('SP1: the tokens the pages use are in globals.css, light and the research pages\' dark', () => {
  const css = read('./globals.css')
  for (const [k, v] of [['line', '#111111'], ['link', '#a8460f'], ['card', '#ffffff']]) assert.match(css, new RegExp(`--color-${k}: +${v};`), k)
  const dark = css.slice(css.indexOf('html[data-theme="dark"]:has([data-research]) {'))
  for (const [k, v] of [['line', '#ece7e1'], ['link', '#f0874a'], ['card', '#1c1e21']]) assert.match(dark, new RegExp(`--color-${k}: +${v};`), `dark ${k}`)
  // The post body and the slides: square, 2 px lines, no radius left.
  const posts = css.slice(css.indexOf('.r-body {'), css.indexOf('body {', css.indexOf('.r-car-live')))
  assert.ok(!posts.includes('border-radius'), 'square')
  assert.match(posts, /\.r-body \.r-table \{[^}]*border: 2px solid var\(--color-line\);/)
  assert.match(posts, /\.r-body blockquote \{ border-left: 4px solid var\(--color-copper\);/)
  assert.match(posts, /\.r-body h2::after \{[^}]*background: var\(--color-copper\);/)
  assert.match(posts, /\.r-body a \{ color: var\(--color-link\);/)
})

// WCAG contrast of the new pairs (globals.css's numbers).
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const lum = (c: number[]) => { const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a: string, b: string) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }

test('SP1: the new words read 4.5:1 or better, light and dark', () => {
  const pairs: [string, string][] = [
    ['#a8460f', '#f6f4f0'], ['#a8460f', '#ffffff'],   // links and copper caps on the page and on a card
    ['#ffffff', '#c2551b'],                           // a tag's words
    ['#b9c4d6', '#0e2240'],                           // the footer's words
    ['#f0874a', '#141517'], ['#f0874a', '#1c1e21'],   // dark research: links on the page and on a card
    ['#56656d', '#ffffff'], ['#1b1c1f', '#ffffff'],   // muted and text on a card
  ]
  for (const [fg, bg] of pairs) assert.ok(ratio(fg, bg) >= 4.5, `${fg} on ${bg}: ${ratio(fg, bg).toFixed(2)}`)
})
