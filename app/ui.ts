// The site's shared buttons (LP1, Kevin 30 Nov 2026): the new look on every padeldoc_web page. Square corners, bold
// Spline Sans, at least 44 px tall. Primary: filled copper, white words (4.56:1). Secondary: a 2 px outline in the
// words' own colour (black on the white pages, white on navy). Theme tokens only (globals.css).
const base = 'inline-flex items-center justify-center min-h-11 px-5 text-base font-bold leading-tight whitespace-nowrap rounded-none border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'

export const BTN_PRIMARY = `${base} border-copper bg-copper text-paper hover:bg-copper-dark hover:border-copper-dark focus-visible:outline-copper`
export const BTN_SECONDARY = `${base} border-current bg-transparent text-current hover:bg-ink/5 focus-visible:outline-current`
// A bigger pair for a page's main call (the old pages' hero buttons): the same, a step up.
export const BTN_BIG = 'min-h-14 px-7 text-lg'
// On navy (the header): the outline and its words white.
export const BTN_ON_NAVY = `${base} border-paper bg-transparent text-paper hover:bg-paper/10 focus-visible:outline-paper`
