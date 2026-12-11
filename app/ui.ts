// The site's shared buttons (LP1, Kevin 30 Nov 2026): the new look on every padeldoc_web page. Square corners, bold
// Spline Sans, at least 44 px tall. Primary: filled copper, white words (4.56:1). Secondary: a 2 px outline in the
// words' own colour (black on the white pages, white on navy). Theme tokens only (globals.css).
// pd-press (MO1b, Kevin 11 Dec 2026): the tools' press, from padel-coach-src's motion rules (app/_tools/site-motion.css):
// scale .96 while pressed, back in 150 ms; most of these are links, which the press doesn't find by itself.
export const PRESS = 'pd-press'
const base = `inline-flex items-center justify-center min-h-11 px-5 text-base font-bold leading-tight whitespace-nowrap rounded-none border-2 transition-colors ${PRESS} focus-visible:outline-2 focus-visible:outline-offset-2`

export const BTN_PRIMARY = `${base} border-copper bg-copper text-paper hover:bg-copper-dark hover:border-copper-dark focus-visible:outline-copper`
export const BTN_SECONDARY = `${base} border-current bg-transparent text-current hover:bg-ink/5 focus-visible:outline-current`
// A bigger pair for a page's main call (the old pages' hero buttons): the same, a step up.
export const BTN_BIG = 'min-h-14 px-7 text-lg'
// A phone's main buttons (SW1, Kevin 4 Dec 2026: the menu's pair and the sticky Sign up free): 52 px tall, the full
// width of their box. With BTN_PRIMARY or BTN_SECONDARY.
export const BTN_TALL = 'h-[52px] w-full'
// On navy (the header): the outline and its words white.
export const BTN_ON_NAVY = `${base} border-paper bg-transparent text-paper hover:bg-paper/10 focus-visible:outline-paper`

// The site pages in the new look (SP1, Kevin 2 Dec 2026): /tools, /research, /about, /privacy, /cookies, /contribute.
// Square everywhere. line, link and card are globals.css tokens that the research pages turn to their dark set.
// A card or a box: a 2 px line on a white ground.
export const CARD = 'border-2 border-line bg-card'
// A small square tag: copper with white words (4.56:1), or a 2 px outline in the words' colour.
const tag = 'inline-flex items-center px-2 py-0.5 text-xs font-bold uppercase tracking-wide'
export const TAG = `${tag} bg-copper text-paper`
export const TAG_OUTLINE = `${tag} border-2 border-current`
// A link in running text or on its own: copper-dark on white (5.9:1), copper-light in dark; bold, underlined.
export const LINK = 'font-semibold text-link underline underline-offset-4 hover:no-underline'
// A link on its own line: the same, at least 44 px tall to tap.
export const LINK_TAP = `inline-flex items-center min-h-11 ${LINK}`
// The small caps line over a heading, as the launch page's.
export const KICKER = 'text-sm font-bold uppercase tracking-[0.14em] text-link'
// A tool's card (/tools and a tool page's Goes well with): the whole card is the link; its screenshot over a 2 px line.
export const TOOL_CARD = `group flex flex-col ${CARD} ${PRESS} hover:border-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper`
export const TOOL_SHOT = 'aspect-[4/3] w-full object-cover object-top border-b-2 border-line'
// A section heading on these pages.
export const H2 = 'text-2xl sm:text-3xl font-bold tracking-tight'
// A section heading on the legal pages (privacy, cookies), a step smaller, with a short copper bar under it.
export const LEGAL_H2 = 'text-2xl font-bold tracking-tight'
