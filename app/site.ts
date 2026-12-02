// Which of the repo's two Netlify sites this build is (padel-coach-src specs/demo-site-spec.md 10.2; Kevin 12 Nov 2026,
// D7): thepadeldoc.com with PADELDOC_SITE unset (exactly as before), demo.thepadeldoc.com with PADELDOC_SITE=demo.
// Read at build time by server components only (the layout, the pages, robots and the sitemap); next.config.ts stops
// the build on any other value.
export const IS_DEMO: boolean = process.env.PADELDOC_SITE === 'demo'

// Launch 1 (Kevin 13 Nov 2026; padel-coach-src specs/launch-1-scope.md): the one line that makes the launch page the
// home page. false: today's home page, with the launch page at /preview/launch. true: / is the launch page; the old
// role pages (/players, /coaches, /clubs), which sell things that aren't open yet, go to it; they and the box league
// page leave the sitemap; the footer loses Clubs. Undo: back to false. On since LH1 (Kevin 2 Dec 2026).
export const LAUNCH_HOME: boolean = true
// The pages that go to the launch page while LAUNCH_HOME is on.
export const LAUNCH_MOVED = ['/players', '/coaches', '/clubs', '/tools/box-league']
export const MAIN_SITE = 'https://thepadeldoc.com'
export const DEMO_HOST = 'demo.thepadeldoc.com'
// Plausible: thepadeldoc.com only (Kevin 16 Nov 2026: no second Plausible site for the demo). The demo build has no
// Plausible tag at all (layout.tsx, and scripts/demo-prebuild.mjs takes it out of the tool pages); its role taps are
// counted by the demo Worker instead (a role and a day, nothing about who). thepadeldoc.com's own tag is as it was.
export const PLAUSIBLE_DOMAIN = 'thepadeldoc.com'
export const plausibleOn = (demo: boolean): boolean => !demo

// On the demo build the marketing pages live on thepadeldoc.com only: each of these moves there, same path.
export const DEMO_MOVED = ['/about', '/coaches', '/players', '/clubs', '/tools', '/tools/:slug', '/contribute', '/cookies',
  // The research blog (Kevin 18 Nov 2026): thepadeldoc.com's only, so no copy of a post on demo.thepadeldoc.com.
  '/research', '/research/:path*',
  // The launch page's preview (DM1, Kevin 2 Dec 2026): the demo build ships no sign-up form (next.config.ts), so the
  // one page there that would draw it goes to thepadeldoc.com's.
  '/preview/launch']

// Where the research section is from a page of this build: here, or on thepadeldoc.com from the demo.
export const researchHref = (demo: boolean): string => (demo ? `${MAIN_SITE}/research` : '/research')

// /robots.txt (app/robots.ts): thepadeldoc.com open with its sitemap; the demo shut, no sitemap (spec 9.3).
export const robotsFor = (demo: boolean) =>
  demo ? { rules: { userAgent: '*', disallow: '/' } } : { rules: { userAgent: '*', allow: '/' }, sitemap: 'https://thepadeldoc.com/sitemap.xml' }
