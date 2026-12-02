// The demo build (padel-coach-src specs/demo-site-spec.md 10.2; Kevin 12 Nov 2026, D7): which site and which Worker,
// the demo's rules at the edge, robots, Plausible, and that thepadeldoc.com's own files stay as they were.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCTION_WORKER, DEMO_WORKER, workerFrom, siteFrom, siteConfig, edgeEnv } from './worker-default.ts'
import { demoRule, ROBOTS_HEADER, ROBOTS_VALUE } from './demo-rules.ts'
import { plausibleOn, PLAUSIBLE_DOMAIN, robotsFor, DEMO_MOVED, MAIN_SITE, DEMO_HOST } from './site.ts'
import { notice, RIBBON, NOTICE_TITLE } from './_demo/copy.ts'
import demoSite, { config as demoSiteConfig } from '../netlify/demo/demo-site.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')
const filesUnder = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? filesUnder(p) : [p]
})

test('the Worker: production with nothing set, the demo only by its exact address, anything else stops', () => {
  assert.equal(workerFrom(undefined), PRODUCTION_WORKER)
  assert.equal(workerFrom(''), PRODUCTION_WORKER)
  assert.equal(workerFrom(PRODUCTION_WORKER), PRODUCTION_WORKER)
  assert.equal(workerFrom(DEMO_WORKER), DEMO_WORKER)
  for (const bad of ['https://padel-share-demo.padel-coach.workers.dev/', 'http://padel-share-demo.padel-coach.workers.dev', 'https://example.com', 'demo', ' ']) {
    assert.throws(() => workerFrom(bad), /NEXT_PUBLIC_PADELDOC_WORKER/, bad)
  }
})

test('the site: padeldoc with nothing set, demo only by "demo"', () => {
  assert.equal(siteFrom(undefined), 'padeldoc')
  assert.equal(siteFrom(''), 'padeldoc')
  assert.equal(siteFrom('demo'), 'demo')
  for (const bad of ['Demo', 'padeldoc', '1', 'true']) assert.throws(() => siteFrom(bad), /PADELDOC_SITE/, bad)
})

test('the pair must agree: no demo site on production\'s Worker, no thepadeldoc.com on the demo\'s', () => {
  assert.deepEqual(siteConfig({}), { site: 'padeldoc', worker: PRODUCTION_WORKER })
  assert.deepEqual(siteConfig({ PADELDOC_SITE: 'demo', NEXT_PUBLIC_PADELDOC_WORKER: DEMO_WORKER }), { site: 'demo', worker: DEMO_WORKER })
  assert.throws(() => siteConfig({ PADELDOC_SITE: 'demo' }), /needs NEXT_PUBLIC_PADELDOC_WORKER/)
  assert.throws(() => siteConfig({ PADELDOC_SITE: 'demo', NEXT_PUBLIC_PADELDOC_WORKER: PRODUCTION_WORKER }), /needs NEXT_PUBLIC_PADELDOC_WORKER/)
  assert.throws(() => siteConfig({ NEXT_PUBLIC_PADELDOC_WORKER: DEMO_WORKER }), /isn't "demo"/)
})

test('an edge function reads Netlify.env first, then process.env', () => {
  assert.equal(edgeEnv('X', { Netlify: { env: { get: () => 'n' } }, process: { env: { X: 'p' } } }), 'n')
  assert.equal(edgeEnv('X', { Netlify: { env: { get: () => undefined } }, process: { env: { X: 'p' } } }), 'p')
  assert.equal(edgeEnv('X', { process: { env: {} } }), undefined)
  assert.equal(edgeEnv('X', {}), undefined)
})

test('the demo\'s rules: the feed and unsubscribe are gone, everything else passes', () => {
  for (const p of ['/unsubscribe', '/unsubscribe/', '/Unsubscribe', '/cal', '/cal/', '/cal/abc.ics', '/CAL/abc.ics']) assert.equal(demoRule(p), 'gone', p)
  for (const p of ['/', '/signin', '/me', '/calendar', '/calx', '/unsubscribed', '/privacy', '/tactics', '/p/ABC234', '/community/market/l/ABC234']) assert.equal(demoRule(p), 'pass', p)
})

test('the demo\'s edge function: 404 before the proxies, noindex on every answer, and nothing at all off the demo', async () => {
  const before = process.env.PADELDOC_SITE
  const page = () => Promise.resolve(new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html', ETag: '"a"' } }))
  let asked = 0
  const ctx = { next: () => { asked += 1; return page() } }
  try {
    // thepadeldoc.com (the variable unset): the function does nothing, whatever the path.
    delete process.env.PADELDOC_SITE
    for (const p of ['/', '/cal/abc.ics', '/unsubscribe']) assert.equal(await demoSite(new Request(`https://thepadeldoc.com${p}`), ctx), undefined, p)
    assert.equal(asked, 0)
    process.env.PADELDOC_SITE = 'demo'
    for (const p of ['/cal/abc.ics', '/unsubscribe', '/unsubscribe?t=1']) {
      const r = await demoSite(new Request(`https://${DEMO_HOST}${p}`), ctx) as Response
      assert.equal(r.status, 404, p)
      assert.equal(r.headers.get(ROBOTS_HEADER), ROBOTS_VALUE)
    }
    assert.equal(asked, 0, 'the proxied paths never go on to the site')
    const r = await demoSite(new Request(`https://${DEMO_HOST}/tactics`), ctx) as Response
    assert.equal(asked, 1)
    assert.deepEqual([r.status, r.headers.get(ROBOTS_HEADER), r.headers.get('ETag'), r.headers.get('Content-Type')], [200, 'noindex', '"a"', 'text/html'])
    assert.equal(await r.text(), '<html></html>')
  } finally {
    if (before === undefined) delete process.env.PADELDOC_SITE
    else process.env.PADELDOC_SITE = before
  }
  assert.deepEqual(demoSiteConfig, { path: '/*' })
})

test('robots, Plausible and the moved pages', () => {
  assert.deepEqual(robotsFor(false), { rules: { userAgent: '*', allow: '/' }, sitemap: 'https://thepadeldoc.com/sitemap.xml' })
  assert.deepEqual(robotsFor(true), { rules: { userAgent: '*', disallow: '/' } })
  // Plausible: thepadeldoc.com only, as it was; the demo build none (Kevin 16 Nov 2026).
  assert.equal(PLAUSIBLE_DOMAIN, 'thepadeldoc.com')
  assert.equal(plausibleOn(false), true)
  assert.equal(plausibleOn(true), false)
  assert.equal(MAIN_SITE, 'https://thepadeldoc.com')
  // Every marketing page of app/ moves; privacy stays (the demo has its own notice) and / is Try it as.
  const pages = readdirSync(join(root, 'app')).filter((n) => existsSync(join(root, 'app', n, 'page.tsx'))).map((n) => `/${n}`)
  for (const p of pages) assert.equal(DEMO_MOVED.includes(p), p !== '/privacy', p)
  assert.ok(DEMO_MOVED.includes('/tools/:slug'))
})

// Kevin 18 Nov 2026: every demo build since 3790cb2 stopped at its own check, because the layout's compiled code kept
// Plausible's address (dead, but there). The site is now text written in at build time, and the layout tests it in the
// same file, so the minifier drops the tag on the demo. Through an import it can't (the real build showed it).
test('Plausible on the demo: the site is fixed at build time and the layout tests it itself', () => {
  const config = read('next.config.ts')
  assert.match(config, /env: \{ NEXT_PUBLIC_PADELDOC_WORKER: worker, PADELDOC_SITE: demo \? 'demo' : '' \}/)
  const layout = read('app/layout.tsx')
  assert.match(layout, /\{process\.env\.PADELDOC_SITE !== 'demo' && \(\s*<Script\b[^>]*src="https:\/\/plausible\.io\/js\/script\.js"/)
  assert.equal(layout.includes('plausibleOn('), false, 'not through the import')
  // The same rule as site.ts plausibleOn, which says it in words.
  assert.equal(plausibleOn(process.env.PADELDOC_SITE === 'demo'), process.env.PADELDOC_SITE !== 'demo')
})

test('the demo\'s words: the notice of spec 9.4, no em dashes', () => {
  const text = JSON.stringify({ notice, RIBBON, NOTICE_TITLE })
  assert.equal(/—|–/.test(text), false)
  for (const part of ['made up', 'YouTube', 'technique clip', 'until the reset that night', 'No account, no email and no name', 'one-way hash for two days', 'no Plausible', 'nothing about who picked it', 'demo.thepadeldoc.com']) assert.ok(text.includes(part), part)
  assert.equal(RIBBON.text, 'Demo, made-up people, resets every night')
})

test('one Worker address: no file of app/ or netlify/ writes one but worker-default.ts', () => {
  const holders = [...filesUnder(join(root, 'app')), ...filesUnder(join(root, 'netlify'))]
    .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'))
    .filter((f) => readFileSync(f, 'utf8').includes('workers.dev'))
    .map((f) => f.slice(root.length + 1).replace(/\\/g, '/'))
  assert.deepEqual(holders, ['app/worker-default.ts'])
  for (const f of ['reviews-strip.tsx', 'signed-in-header.tsx', 'usage-beacon.tsx', 'usage-counter.tsx', 'used-by-strip.tsx']) {
    assert.match(read(`app/${f}`), /import \{ WORKER \} from '.\/worker-url'/, f)
  }
  // The pages' module names no address and never imports the module that does.
  assert.equal(/worker-default|https:/.test(read('app/worker-url.ts').replace(/^\/\/.*$/gm, '')), false)
})

// DM1 (Kevin 2 Dec 2026): every demo build since LP1 (30 Nov) stopped at its own check, because the launch page's
// sign-up form (app/_tools/signup-form.js, the padel-coach-src release's module) holds production's Worker address,
// and the test above only read .ts and .tsx. Now: every file in app/ that Next could compile, any kind, and production's
// address in none of them but the two the demo build never ships.
test('DM1: no file the demo build compiles holds production\'s Worker address', () => {
  const holders = filesUnder(join(root, 'app'))
    .filter((f) => /\.(ts|tsx|js|jsx|mjs|cjs|json|css)$/.test(f) && !/\.test\.(ts|mjs)$/.test(f))
    .filter((f) => readFileSync(f, 'utf8').includes(PRODUCTION_WORKER))
    .map((f) => f.slice(root.length + 1).replace(/\\/g, '/'))
  // worker-default.ts: next.config.ts and the edge functions only, never a page (the test above). signup-form.js: the
  // demo build puts the stand-in in its place (below).
  assert.deepEqual(holders.sort(), ['app/_tools/signup-form.js', 'app/worker-default.ts'])
  // The swap: on the demo only, every import of _tools/signup-form (with or without .js, either slash) goes to the
  // stand-in, which holds no Worker address at all and has the real module's exports.
  const config = read('next.config.ts')
  assert.match(config, /\.\.\.\(demo \? \{\s*webpack: \(config, \{ webpack \}\) => \{/)
  const m = config.match(/new webpack\.NormalModuleReplacementPlugin\((\/.+\/),\s*path\.join\(process\.cwd\(\), 'app', '_demo', 'signup-form\.js'\)\)/)
  assert.ok(m, 'the replacement, to app/_demo/signup-form.js')
  const pattern = new Function(`return ${m[1]}`)() as RegExp
  for (const request of ['./_tools/signup-form', './_tools/signup-form.js', 'C:\\site\\app\\_tools\\signup-form.js', '/site/app/_tools/signup-form.js']) assert.ok(pattern.test(request), request)
  assert.equal(pattern.test('./_tools/signup-form.d.ts') || pattern.test('./launch-signup'), false)
  for (const f of filesUnder(join(root, 'app')).filter((x) => /\.(tsx?|jsx?)$/.test(x) && !x.includes('.test.'))) {
    for (const imp of readFileSync(f, 'utf8').matchAll(/from '([^']*signup-form[^']*)'/g)) assert.ok(pattern.test(imp[1]), `${f}: ${imp[1]} is swapped on the demo`)
  }
  const stand = read('app/_demo/signup-form.js')
  assert.equal(/workers\.dev|https?:/.test(stand.replace(/^\/\/.*$/gm, '')), false)
  assert.match(stand, /export default function SignUpForm\(\) \{\s*return null\s*\}/)
  assert.match(stand, /export function signUpReady\(\) \{\s*return false\s*\}/)
  // The only demo page that would draw the form goes to thepadeldoc.com's; / goes to /signin.
  assert.ok(DEMO_MOVED.includes('/preview/launch'))
  assert.ok(read('app/page.tsx').includes("if (IS_DEMO) redirect('/signin')"))
})

// The real thing: when .next holds a demo build (a local `PADELDOC_SITE=demo npm run build`), the build check's own scan
// of it finds nothing. Skipped when .next is thepadeldoc.com's build or there is none.
test('DM1: a demo build in .next holds production\'s Worker address in no file', async (t) => {
  const server = join(root, '.next', 'required-server-files.json')
  const env = existsSync(server) ? JSON.parse(readFileSync(server, 'utf8'))?.config?.env : null
  if (!env || env.PADELDOC_SITE !== 'demo') return t.skip('no demo build in .next')
  const { productionAddressIn } = await import('../scripts/demo-prebuild.mjs')
  assert.deepEqual(productionAddressIn(root), [])
})

test('thepadeldoc.com is untouched: its proxies still in netlify.toml, the demo\'s edge function never in the repo', () => {
  const toml = read('netlify.toml')
  assert.ok(toml.includes(`to = "${PRODUCTION_WORKER}/v1/signin/unsubscribe"`))
  assert.ok(toml.includes(`to = "${PRODUCTION_WORKER}/v1/cal/:splat"`))
  assert.equal(toml.includes('demo'), false, 'netlify.toml says nothing of the demo')
  assert.ok(read('.gitignore').split(/\r?\n/).includes('netlify/edge-functions/demo-site.ts'))
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.scripts.build, 'next build')
  // The build stamp first (scripts/build-stamp.mjs, Kevin 14 Nov 2026), then the demo's own steps as before.
  assert.equal(pkg.scripts.prebuild, 'node scripts/build-stamp.mjs && node scripts/demo-prebuild.mjs')
  assert.equal(pkg.scripts.postbuild, 'node scripts/demo-prebuild.mjs --check')
})
