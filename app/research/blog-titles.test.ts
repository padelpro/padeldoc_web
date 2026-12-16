// Blog titles (Kevin 24 Nov 2026): a post's title is a question a player or coach would ask, with no date in it (the date is
// on the card and the page). An optional "kicker" in the front matter is a small line above the title on the post page
// only, never on the /research card. latest.json goes by date, so an older post added later never takes the New dot.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { postFrom, loadPosts, latestJson, feedXml } from './posts.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8')
const CONTENT = join(root, 'content', 'research')
const copy = JSON.parse(read('app', '_copy', 'research.json'))

const front = (o: Record<string, string>) => `---\n${Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\nBody.\n`
const base = { title: '"A question?"', slug: '"2026-11-24-a"', date: '"2026-11-24"', summary: '"One sentence."', image: '"/og.png"',
  tags: '["padel"]', type: '"roundup"', draft: 'false' }

test('kicker: read when present, trimmed; absent leaves the post exactly as before', () => {
  const withK = postFrom(front({ ...base, kicker: '"  Research Roundup "' }), '2026-11-24-a')
  assert.equal(withK.kicker, 'Research Roundup')
  const without = postFrom(front(base), '2026-11-24-a')
  assert.equal('kicker' in without, false, 'no kicker key at all')
  assert.deepEqual(Object.keys(without).sort(), ['body', 'date', 'draft', 'image', 'slug', 'summary', 'tags', 'title', 'type'])
  assert.throws(() => postFrom(front({ ...base, kicker: '""' }), '2026-11-24-a'), /kicker must be text/)
  assert.throws(() => postFrom(front({ ...base, kicker: 'true' }), '2026-11-24-a'), /kicker must be text/)
})

test('kicker: drawn above the title on the post page only, never on the /research card or the home card', () => {
  const post = read('app', 'research', '[slug]', 'page.tsx')
  // SP1: through the site's PageTitle, which draws the kicker (when there is one), then the title.
  assert.match(post, /<PageTitle kicker=\{p\.kicker\}[^>]*>\{p\.title\}<\/PageTitle>/, 'the post page: the kicker, then the title')
  assert.match(read('app', 'site-parts.tsx'), /\{kicker && <p [^>]*>\{kicker\}<\/p>\}\s*<h1/, 'PageTitle: the kicker, then the title')
  assert.ok(!read('app', 'research', 'page.tsx').includes('kicker'), 'not on the list card')
  assert.ok(!read('app', 'research', 'latest-card.tsx').includes('kicker'), 'not on the home card')
  // The date once on each: one <time> on the card and one on the post page.
  assert.equal((read('app', 'research', 'page.tsx').match(/<time /g) || []).length, 1)
  assert.equal((post.match(/<time /g) || []).length, 1)
})

test('the 23 Nov roundup: the new title and kicker, slug, date and summary as Kevin set it on 25 Nov, no date in the title', () => {
  const p = loadPosts({ dir: CONTENT, drafts: false }).find((x) => x.slug === '2026-11-23-research-roundup')!
  assert.equal(p.title, 'Is stretching before padel a waste of time?')
  assert.equal(p.kicker, 'Research Roundup')
  assert.equal(p.date, '2026-11-23')
  assert.equal(p.summary, 'Not for injuries: a review of 15 studies and over 9,000 people found stretching made no clear difference, while short neuromuscular warm-ups were linked to 28% fewer leg injuries.')
  assert.ok(!/November|2026/.test(p.title))
  assert.ok(!/\d{4}|November/.test(p.kicker!), 'no date in the kicker')
  const feed = feedXml(loadPosts({ dir: CONTENT, drafts: false }), copy)
  assert.ok(feed.includes('<title>Is stretching before padel a waste of time?</title>'))
  assert.ok(!feed.includes('Padel Research Roundup: 23 November 2026'))
})

// PUB1 (Kevin 16 Dec 2026): three roundups published at once; the newest is 14 December.
test('latest.json: names the 14 Dec post; the TUD post (25 Jun 2026, added on 24 Nov) never takes it', () => {
  // The real content folder, the TUD post in it (blog-titles-2, Kevin 24 Nov 2026): no stand-in.
  const posts = loadPosts({ dir: CONTENT, drafts: false })
  const tud = posts.find((p) => p.slug === '2026-06-25-irish-padel-1000-rallies')
  assert.ok(tud, 'the TUD post is in content/research')
  assert.equal(tud.date, '2026-06-25')
  const now = latestJson(posts)!
  assert.equal(now.slug, '2026-12-14-research-roundup')
  assert.equal(now.title, 'Does the score change who wins the point?')
  assert.deepEqual(Object.keys(now).sort(), ['date', 'slug', 'summary', 'title'], 'no kicker in latest.json')
  assert.equal(posts[0].slug, '2026-12-14-research-roundup', 'first on /research too')
  assert.deepEqual(posts.slice(0, 4).map((p) => p.date), ['2026-12-14', '2026-12-07', '2026-11-30', '2026-11-23'], 'newest first')
  assert.equal(posts[posts.length - 1].slug, tud.slug, 'the oldest, so last on /research')
})

test('the 17 Nov roundup and the TUD post: question titles, no date in them; the TUD post has no kicker and no Sources', () => {
  const posts = loadPosts({ dir: CONTENT, drafts: false })
  const r17 = posts.find((p) => p.slug === '2026-11-17-research-roundup')!
  assert.equal(r17.title, 'Where do padel players actually get hurt?')
  assert.equal(r17.kicker, 'Research Roundup')
  assert.equal(r17.date, '2026-11-17')
  assert.equal(r17.summary, 'Mostly the upper limbs. Half of the padel players in a new survey had been injured, plus caffeine dosing, court sprints and a simple knee check.')
  const tud = posts.find((p) => p.slug === '2026-06-25-irish-padel-1000-rallies')!
  assert.equal(tud.title, 'What actually wins points at club level in Ireland?')
  assert.equal('kicker' in tud, false)
  assert.equal(tud.draft, false)
  assert.equal(tud.image, '/og.png')
  assert.equal(tud.type, 'deep-dive')
  assert.ok(!/^#+\s*Sources/im.test(tud.body))
  for (const p of posts) assert.ok(p.title.endsWith('?') && !/\b(19|20)\d\d\b|January|February|March|April|May|June|July|August|September|October|November|December/.test(p.title), p.title)
  const feed = feedXml(posts, copy)
  for (const p of posts) assert.ok(feed.includes(`<title>${p.title.replace(/'/g, '&apos;')}</title>`), p.title)
})

test('no em dashes in any post or the research pages', () => {
  const files = [...readdirSync(CONTENT).filter((f) => f.endsWith('.md')).map((f) => ['content', 'research', f]),
    ['app', 'research', 'page.tsx'], ['app', 'research', '[slug]', 'page.tsx'], ['app', 'research', 'posts.ts'], ['app', '_copy', 'research.json']]
  for (const f of files) assert.ok(!read(...f).includes(String.fromCharCode(0x2014)), f.join('/'))
})
