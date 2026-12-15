import copy from './_copy/launch.json'
import { changeOf, marksOf, tally } from './launch-demo'

// The launch page's panels (HP1, Kevin 15 Dec 2026): one shared piece. A square 2 px frame; a navy caption bar with a
// 4 px copper line under it, small mono capitals, the name on the left and DEMO (and a detail) on the right in
// copper-light. A dashed frame says coming soon. A drawn panel (a made-up sample, no real person in it) is
// role="img" with a plain-words label, and nothing inside one takes a tap or focus; a panel round a real screenshot
// is a figure and the screenshot keeps its alt.
// Every word is the copy file's ("samples"); the sums (the strip's count, a row's change) are launch-demo.ts.
// The looks: 'band' on a white or sand band (the dark panel on a device set to dark), 'navy' the same on the navy
// band with a white frame, 'white' the copper band's, white with black words in light and dark alike.
const D = copy.samples
type Look = 'band' | 'navy' | 'white'
const LOOK: Record<Look, { box: string; line: string; hair: string; muted: string }> = {
  band: { box: 'border-lp-line bg-lp-band text-lp-text', line: 'border-lp-line', hair: 'border-lp-text/15', muted: 'text-lp-muted' },
  navy: { box: 'border-paper bg-lp-band text-lp-text', line: 'border-lp-line', hair: 'border-lp-text/15', muted: 'text-lp-muted' },
  white: { box: '[color-scheme:light] border-ink bg-paper text-ink', line: 'border-ink', hair: 'border-ink/15', muted: 'text-card-muted' },
}
const pad = 'px-3 py-3 md:px-5 md:py-4'

export function Panel({ id, name, detail, look = 'band', dashed = false, label, children }:
  { id: string; name: string; detail?: string; look?: Look; dashed?: boolean; label?: string; children: React.ReactNode }) {
  return (
    <figure data-panel={id} role={label ? 'img' : undefined} aria-label={label} className={`border-2 ${dashed ? 'border-dashed' : ''} ${LOOK[look].box}`}>
      <figcaption data-panel-bar className={`flex items-center justify-between gap-3 border-b-4 border-copper bg-navy ${pad} font-mono text-xs font-medium uppercase leading-snug tracking-[0.08em] text-paper`}>
        <span>{name}</span>
        <span data-panel-demo className="text-right text-copper-light">{detail ? `${D.demo} / ${detail}` : D.demo}</span>
      </figcaption>
      {children}
    </figure>
  )
}

// The score sample: two teams, their sets and the game (the first on copper, the second on navy), then the last 20
// points as a strip of marks, a point won up in copper and a point lost down in grey, never by colour alone.
export function ScorePanel() {
  const S = D.score, L = LOOK.band
  return (
    <Panel id="score" name={S.name} detail={S.detail} label={S.label}>
      {S.teams.map((t, i) => (
        <div key={t.name} data-score-team className={`grid grid-cols-[1fr_14%_14%_14%] items-center border-b ${L.hair} ${pad} font-mono text-base font-medium md:text-xl`}>
          <span>{t.name}</span>
          {t.sets.map((s, k) => <span key={k} className="text-center">{s}</span>)}
          <span data-score-game className={`py-1.5 text-center text-paper ${i === 0 ? 'bg-copper' : 'bg-navy'}`}>{t.game}</span>
        </div>
      ))}
      <div className={`flex items-center justify-between gap-3 ${pad} font-mono text-sm font-medium`}>
        <span>{S.last}</span>
        <span data-score-tally>{tally(S.points).said}</span>
      </div>
      <div data-score-marks className="relative mx-3 mb-3 flex h-24 items-center gap-1 md:mx-5 md:mb-4">
        <span className={`absolute inset-x-0 top-1/2 -mt-px border-t-2 ${L.hair}`} />
        {marksOf(S.points).map((won, i) => (
          <span key={i} data-mark={won ? 'won' : 'lost'} className={`relative h-[46%] flex-1 ${won ? '-translate-y-[55%] bg-copper' : 'translate-y-[55%] bg-lp-muted'}`} />
        ))}
      </div>
    </Panel>
  )
}

// A real screenshot in a panel. A phone: zoomed to the part that reads (the box is that part's shape and the
// screenshot is drawn wider than it, from its own corner); from md the whole screenshot.
// A screen under 600 px wide gets the copy file's "small": the same picture with fewer pixels and the same shape, so
// the width and height below still hold its place (TW12, Kevin 15 Dec 2026). From 600 px the file is as before.
type Shot = { src: string; small?: string; width: number; height: number; alt: string }
export const SMALL_SHOT = '(max-width: 599px)'
const ZOOM = {
  // The Tagger: the left 70% and the top 64% (the video, its buttons and the timeline).
  tags: { box: 'max-md:aspect-[1120/690]', img: 'max-md:left-0 max-md:top-0 max-md:w-[142.86%]' },
  // The Analyser: 65% of the width and 64% of the height, from 4% in and 6% down (the player and his pose).
  pose: { box: 'max-md:aspect-[1040/640]', img: 'max-md:left-[-5.77%] max-md:top-[-9.375%] max-md:w-[153.85%]' },
}
export function ShotPanel({ kind, shot, look = 'band' }: { kind: 'tags' | 'pose'; shot: Shot; look?: Look }) {
  const totals = kind === 'tags' ? D.tags.totals : null
  return (
    <Panel id={kind} name={D[kind].name} look={look}>
      <div data-shot={kind} className={`relative overflow-hidden bg-ink ${ZOOM[kind].box}`}>
        <picture className="contents">
          {shot.small && <source media={SMALL_SHOT} srcSet={shot.small} />}
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async"
            className={`block h-auto max-md:absolute max-md:max-w-none md:w-full ${ZOOM[kind].img}`} />
        </picture>
      </div>
      {totals && (
        <dl data-shot-totals className={`flex justify-between gap-2 border-t-2 ${LOOK[look].line} ${pad}`}>
          {totals.map((t) => (
            <div key={t.name} className="flex flex-col-reverse">
              <dd className="font-mono text-2xl font-medium leading-tight">{t.n}</dd>
              <dt className={`text-xs font-bold uppercase tracking-[0.1em] ${LOOK[look].muted}`}>{t.name}</dt>
            </div>
          ))}
        </dl>
      )}
    </Panel>
  )
}

// The sample week: seven columns, each day's blocks (gym navy, court copper, the match blue, rest a dashed outline,
// each with its word), and three boxes under it. Dashed: coming soon.
const KIND: Record<string, string> = {
  gym: 'bg-navy text-paper',
  court: 'bg-copper text-paper',
  match: 'bg-match text-paper',
  rest: 'outline-2 -outline-offset-2 outline-dashed outline-lp-muted text-lp-muted',
}
export function WeekPanel() {
  const W = D.week, L = LOOK.band
  return (
    <Panel id="week" name={W.name} detail={W.detail} label={W.label} dashed>
      {/* The blocks' words are sized by the panel's own width (the row is the container), so a word fits its day's
          seventh at every width: a 320 px panel on a small phone, a 358 px one beside the words at 820. */}
      <ol data-week className={`@container grid grid-cols-7 border-b-2 ${L.line}`}>
        {W.days.map((d, i) => (
          <li key={i} data-week-day className={`flex min-h-[104px] min-w-0 flex-col gap-[5px] px-1 py-2 md:min-h-[118px] md:py-2.5 ${i ? `border-l ${L.hair}` : ''}`}>
            <span className={`text-center font-mono text-[11.5px] font-medium ${L.muted}`}>{d.day}</span>
            {d.does.map((k) => (
              <span key={k} data-week-kind={k} className={`block py-1.5 text-center text-[clamp(9px,2.9cqw,12px)] font-bold uppercase leading-[1.15] md:py-[9px] ${KIND[k]}`}>
                {(W.kinds as Record<string, string>)[k]}
              </span>
            ))}
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-3 gap-2 p-3">
        {W.stats.map((s) => (
          <div key={s.name} data-week-stat className={`border-2 ${L.line} p-2 md:px-3 md:py-2.5`}>
            <span className="block font-mono text-[21px] font-medium leading-none tracking-[-0.02em] md:text-[26px]">{s.n}</span>
            <span className={`mt-[5px] block text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] md:text-[11.5px] md:tracking-[0.1em] ${L.muted}`}>{s.name}</span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

// The player page sample: the same three numbers four weeks ago and this week (the second column on pale sand, its
// heading in copper-dark, each change worked out and said in words, in green), then the coach's last note.
export function ThenNowPanel() {
  const G = D.page, L = LOOK.white
  return (
    <Panel id="page" name={G.name} detail={G.detail} label={G.label} look="white">
      <div className="grid grid-cols-2">
        {(['then', 'now'] as const).map((col, c) => (
          <div key={col} data-page-col={col} className={`p-3 md:px-[18px] md:py-4 ${c ? `border-l-2 ${L.line} bg-sand-pale` : ''}`}>
            <p className={`border-b-2 ${L.line} pb-2.5 font-mono text-xs font-medium uppercase tracking-[0.1em] ${c ? 'text-copper-dark' : L.muted}`}>{G[col]}</p>
            {G.rows.map((r, i) => (
              <div key={r.name} data-page-row className={i < G.rows.length - 1 ? `border-b ${L.hair} py-3.5` : 'pb-1 pt-3.5'}>
                <span className="block font-mono text-[27px] font-medium leading-none tracking-[-0.02em] md:text-[34px]">
                  {r[col]}{r.unit}
                  {c > 0 && <span data-page-change className="ml-1.5 whitespace-nowrap font-sans text-xs font-semibold tracking-normal text-accent-3 md:ml-2 md:text-[13px]">{changeOf(r.then, r.now, G)}</span>}
                </span>
                <span className={`mt-1.5 block text-sm font-medium leading-snug ${L.muted}`}>{r.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={`border-t-2 ${L.line} p-3 md:px-[18px] md:py-3.5`}>
        <p className={`font-mono text-[11.5px] font-medium uppercase tracking-[0.1em] ${L.muted}`}>{G.from}</p>
        <p className="mt-1 text-base font-semibold leading-[1.35]">{G.note}</p>
      </div>
    </Panel>
  )
}
