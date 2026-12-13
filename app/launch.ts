// The launch landing page's pure parts (padel-coach-src specs/launch-1-scope.md, Kevin 13 Nov 2026). PURE, in a .ts file
// so Node's test runner can load it (usage-sentence.ts says why); tested in launch.test.ts. The page is launch-page.tsx.

// The headline shown: _copy/launch.json's "headline" is its number, 1 to 4. Anything else: the first.
export function headlineOf(copy: { headline?: unknown; headlines?: unknown }): string {
  const all = Array.isArray(copy.headlines) ? copy.headlines.filter((h): h is string => typeof h === 'string' && !!h.trim()) : []
  const n = typeof copy.headline === 'number' && Number.isInteger(copy.headline) ? copy.headline : 1
  return all[n - 1] || all[0] || ''
}

// A headline or heading in lines (WS2, Kevin 13 Dec 2026): a \n in the words is a break kept at every width.
export const linesOf = (words: unknown): string[] => String(words ?? '').split('\n').map((l) => l.trim()).filter(Boolean)

// What you can stop paying for (WS2): its total line, with the figures from the Prices block's coaches card, so the two
// never disagree. {later}: the card's later price ("€29"); {founding}: the figure that starts its big price ("€10" of
// "€10 a month"). '' when either isn't there, so a wrong figure is never shown.
export function valueTotal(words: string, coach: { later?: string; big?: string } | undefined): string {
  const later = coach?.later?.trim() || ''
  const founding = /^€\s?\d+(?:[.,]\d+)?/.exec(coach?.big?.trim() || '')?.[0] || ''
  if (!later || !founding || !words) return ''
  return words.replace('{later}', later).replace('{founding}', founding)
}

// The coming-soon names an email can be left for.
export const SOON_TOPICS = ['training', 'academy', 'community'] as const
export type SoonTopic = (typeof SOON_TOPICS)[number]
export const isSoonTopic = (v: unknown): v is SoonTopic => typeof v === 'string' && (SOON_TOPICS as readonly string[]).includes(v)

// An email worth sending to the Worker: one @, something either side, a dot in the host, no spaces, 254 at most.
export function emailOk(v: unknown): boolean {
  if (typeof v !== 'string') return false
  const e = v.trim()
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

// What the "Tell me when it's ready" box sends: { topic, email }, or null when either isn't right.
export function soonBody(topic: unknown, email: unknown): { topic: SoonTopic; email: string } | null {
  if (!isSoonTopic(topic) || !emailOk(email)) return null
  return { topic, email: (email as string).trim().toLowerCase() }
}

// "Tell me when {name} is ready" with the name in.
export const withName = (words: string, name: string): string => String(words || '').replace('{name}', name)

// The confirm link's token (app/launch/confirm): the page's ?t=, or '' when it isn't there or isn't the shape the
// Worker signs (four dot-separated parts of URL-safe characters).
export function tokenOf(search: unknown): string {
  let t = ''
  try { t = new URLSearchParams(typeof search === 'string' ? search : '').get('t') || '' } catch { return '' }
  return /^[a-z]+\.\d{9,11}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(t) && t.length <= 600 ? t : ''
}

// The confirm page's one line.
export function confirmSaid(phase: string, name: string, C: Record<string, string>): string {
  const words = C[phase] || C.failed || ''
  return withName(words, name || '')
}

// The home page's title, description and share card while the launch page is the home page (LH1, Kevin 2 Dec 2026;
// app/page.tsx). Words from _copy/launch.json "meta"; the picture is the site's own /og.png (the logo, 1200 by 630). The
// title is whole, without the layout's "· Padel Doc" after it. A plain object, so the test reads it without Next.
export type HomeMeta = { title: string; description: string; imageAlt: string }
export function homeMetadata(m: HomeMeta) {
  const image = { url: '/og.png', width: 1200, height: 630, alt: m.imageAlt }
  return {
    title: { absolute: m.title },
    description: m.description,
    alternates: { canonical: '/' },
    openGraph: { type: 'website' as const, siteName: 'The Padel Doc', url: '/', title: m.title, description: m.description, images: [image] },
    twitter: { card: 'summary_large_image' as const, title: m.title, description: m.description, images: [{ url: image.url, alt: image.alt }] },
  }
}
