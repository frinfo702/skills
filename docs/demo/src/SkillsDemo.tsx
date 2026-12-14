// Imported part by part, not from kit/index, so the bundle carries only these
import { Stage } from '../kit/stage'
import type { Act } from '../kit/act'
import { Bar, Caret, Window } from '../kit/window'
import { Collapse } from '../kit/motion/Collapse'
import { States } from '../kit/motion/States'
import { Stream } from '../kit/motion/Stream'
import { Spinner } from '../kit/parts/Spinner'
import './demo.css'

// The page's one idea, shown: ask an agent in plain words and it picks the
// right skill. Started from the ai-chat gold: a thread anchored above the
// input, which ends a gutter above the stage while the window runs off below.
//
// Beats: a plain question is typed and sent; the agent names the skill it
// picked (spinner, then the skill's dot) and streams a one-line result; a
// second, different question picks a different skill. Plays once; the still
// (both turns answered) is the payoff and the poster.
//
// Real strings: the title, two questions, two skill names, two results.
// The earlier turn is placeholder, so the eye lands on the last exchanges.

type Phase = 'off' | 'working' | 'done'
type Turn = { phase: Phase; words: number }

const TURNS = [
  {
    ask: 'ready to push?',
    skill: 'audit-push',
    tone: 'eng',
    result: 'Fix first: the retry loop never stops on a 401.',
  },
  {
    ask: 'is this comparison fair?',
    skill: 'ml-research-practices',
    tone: 'research',
    result: 'Not yet: the baseline ran 3 seeds, the method 1.',
  },
] as const

// Placeholder widths for the earlier exchanges: a command, then its output
// lines. Percent of the pane, so they fit the phone design too
const PAST = [
  ['26%', '51%', '37%'],
  ['36%', '60%'],
  ['21%', '46%', '53%'],
]

const wordsOf = (s: string) => s.split(' ').length

type S = { draft: string; typing: boolean; turns: [Turn, Turn] }

const off: Turn = { phase: 'off', words: 0 }
const initial: S = { draft: '', typing: false, turns: [off, off] }
const poster: S = {
  draft: '',
  typing: false,
  turns: TURNS.map((t) => ({ phase: 'done', words: wordsOf(t.result) })) as [Turn, Turn],
}

async function ask(a: Act<S>, i: 0 | 1) {
  const t = TURNS[i]
  const turn = (patch: Partial<Turn>) => (s: S) => {
    const turns = [...s.turns] as [Turn, Turn]
    turns[i] = { ...turns[i], ...patch }
    return { turns }
  }
  a.mark(`ask-${i}`)
  a.put({ typing: true })
  await a.type('draft', t.ask, { interval: 45 })
  await a.wait(380)
  // Sent: the input empties as the question lands in the thread
  a.mark(`send-${i}`)
  await a.set((s) => ({ draft: '', typing: false, ...turn({ phase: 'working' })(s) }))
  await a.wait(1000)
  a.mark(`answer-${i}`)
  await a.set(turn({ phase: 'done' }))
  await a.wait(160)
  for (let w = 1; w <= wordsOf(t.result); w++) {
    a.put(turn({ words: w }))
    await a.wait(42)
  }
}

async function script(a: Act<S>) {
  await a.wait(900)
  await ask(a, 0)
  await a.wait(1300)
  await ask(a, 1)
  await a.wait(2400)
}

export default function SkillsDemo() {
  return (
    <Stage
      width={552}
      height={352}
      compact={{ below: 520, width: 358, height: 340 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      className="sd"
    >
      {(s) => (
        <Window chrome="terminal" lights="grey" title="~/code/api" className="sd-win">
          <div className="ss-term sd-body">
            <div className="sd-thread">
              {/* Earlier exchanges, placeholder: the screen is full from frame
                  one, and they leave upward under the fade as new turns land */}
              {PAST.map(([cmd, ...out], i) => (
                <div key={i} className="sd-turn sd-past" aria-hidden>
                  <div className="ss-term__line ss-term__prompt">
                    <span className="ss-term__sigil">❯</span>
                    <Bar w={cmd} h={7} r={3.5} className="sd-bar sd-bar--cmd" />
                  </div>
                  {out.map((w, j) => (
                    <div key={j} className="sd-out"><Bar w={w} h={6} r={3} className="sd-bar" /></div>
                  ))}
                </div>
              ))}

              {TURNS.map((t, i) => {
                const turn = s.turns[i]
                return (
                  <Collapse key={t.skill} open={turn.phase !== 'off'} reveal="drop" from="below">
                    <div className="sd-turn" data-tone={t.tone}>
                      <div className="ss-term__line ss-term__prompt">
                        <span className="ss-term__sigil">❯</span>
                        <span className="ss-term__cmd">{t.ask}</span>
                      </div>
                      <div className="sd-out sd-skill">
                        <States
                          className="sd-mark"
                          value={turn.phase === 'done' ? 'done' : 'working'}
                          states={{ working: <Spinner size={10} />, done: <span className="sd-dot" /> }}
                        />
                        <span className="dim">Using</span> <span className="sd-name">{t.skill}</span>
                      </div>
                      <div className="sd-out sd-result">
                        <Stream text={t.result} count={turn.words} />
                      </div>
                    </div>
                  </Collapse>
                )
              })}
            </div>

            {/* Typed text steps a character at a time, as a real terminal does */}
            <div className="sd-input" data-focus={s.typing || undefined} data-snap>
              <span className="ss-term__sigil">❯</span>
              <span className="ss-term__cmd">{s.draft}</span>
              <Caret still={s.typing} />
              {/* Always mounted, out of the flow: it fades, never pops */}
              <span className="sd-placeholder" data-on={!s.typing && !s.draft ? '' : undefined}>
                Ask anything
              </span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
