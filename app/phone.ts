// The website on a phone (SW1, Kevin 4 Dec 2026): the pure rules behind the full-screen menu (site-menu.tsx), the price
// cards you swipe (launch-prices.tsx) and the sticky "Sign up free" (launch-sticky.tsx). PURE, in a .ts file so Node's
// test runner can load it (usage-sentence.ts says why); tested in launch.test.ts. No words here: they are in
// _copy/header.json and _copy/launch.json.

// "Phones only" is below Tailwind's md, as the header's links always were.
export const MD = 768

// The menu tells the page it is open or shut (the sticky bar hides under it); a price card's button tells the sign-up
// cards which role to open on.
export const MENU_EVENT = 'pd:menu'
export const ROLE_EVENT = 'pd:signup-role'

// Prices, from the menu: the launch page's own band, or the home page's from any other page. While the launch page is
// not the home page, its preview; on the demo build (no launch page there), thepadeldoc.com's.
export const pricesHref = (launchHome: boolean, demo = false, mainSite = ''): string =>
  demo ? `${mainSite}/#prices` : launchHome ? '/#prices' : '/preview/launch#prices'

// The menu's four rows, in order. Each goes where the desktop header's link of the same name goes.
export type MenuRow = { id: 'tools' | 'coaches' | 'prices' | 'research'; label: string; href: string }
export function menuRows(words: { tools: string; coaches: string; prices: string; research: string },
  hrefs: { coaches: string; prices: string; research: string }): MenuRow[] {
  return [
    { id: 'tools', label: words.tools, href: '/tools' },
    { id: 'coaches', label: words.coaches, href: hrefs.coaches },
    { id: 'prices', label: words.prices, href: hrefs.prices },
    { id: 'research', label: words.research, href: hrefs.research },
  ]
}

// Tab in the open menu. Its stops, in order: the close button, the rows, the buttons. Tab from the last goes to the
// first and Shift+Tab from the first to the last; focus anywhere else comes back in. null: the browser's own next stop
// is already inside.
export function trapStep(count: number, at: number, back: boolean): number | null {
  if (count <= 0) return null
  if (at < 0) return back ? count - 1 : 0
  if (!back && at === count - 1) return 0
  if (back && at === 0) return count - 1
  return null
}

// A click while the menu is open: does it shut the menu (DP1b, Kevin 12 Dec 2026: a press outside a menu closes it, as
// Cancel would)? On the menu button: no, the button shuts it itself. Outside the menu (the header beside the button):
// yes. Inside it (it covers the rest of the screen): only on its blank space, not on a row, a button or its words.
export type MenuClick = { inPanel: boolean; onButton: boolean; onControl: boolean }
export const clickShutsMenu = (c: MenuClick): boolean => !c.onButton && (!c.inPanel || !c.onControl)

// Something you type in has focus (the keyboard is up): a text box, not a tick box or a button.
const NOT_TYPED = ['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file', 'color', 'image', 'hidden']
export function isField(tag: unknown, type?: unknown, editable = false): boolean {
  const t = typeof tag === 'string' ? tag.toLowerCase() : ''
  if (editable || t === 'textarea' || t === 'select') return true
  return t === 'input' && !NOT_TYPED.includes(typeof type === 'string' ? type.toLowerCase() : '')
}

// The sticky "Sign up free": never for someone signed in (or while we are still finding out), never with a sign-up
// card on screen (so no two sign-up buttons in view), never under the open menu, never over the keyboard.
export type StickyState = { signedIn: boolean; cardInView: boolean; menuOpen: boolean; fieldFocused: boolean }
export const stickyShown = (s: StickyState): boolean => !s.signedIn && !s.cardInView && !s.menuOpen && !s.fieldFocused

// The swipe row. Where it scrolls to so a card sits in the middle, and which card is in view (the one whose middle is
// nearest the row's), both from the scroll position alone.
export const centreLeft = (cardLeft: number, cardWidth: number, rowWidth: number): number => Math.max(0, Math.round(cardLeft - (rowWidth - cardWidth) / 2))
export function nearestCard(cards: { left: number; width: number }[], scrollLeft: number, rowWidth: number): number {
  const mid = scrollLeft + rowWidth / 2
  let best = 0, gap = Infinity
  cards.forEach((c, i) => { const d = Math.abs(c.left + c.width / 2 - mid); if (d < gap) { gap = d; best = i } })
  return best
}
// The card the row opens on: Coaches, the middle one.
export const OPEN_ON = 1
