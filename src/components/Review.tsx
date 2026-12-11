import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Monster } from '../monsters'
import { IconClose } from '../Icons'
import { errorMeta, type Question } from '../types'
import { applyReview } from '../srs'
import { relativeDay } from '../image'

function Confetti() {
  const colors = ['#FFC93C', '#33D69F', '#4D9DFF', '#FF6FA5', '#9B7BFF']
  const bits = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.45,
        dur: 1.1 + Math.random() * 0.9,
        color: colors[i % colors.length],
      })),
    [],
  )
  return (
    <div className="confetti">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.left}%`,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.dur}s`,
            background: b.color,
          }}
        />
      ))}
    </div>
  )
}

export default function Review({ items, onClose }: { items: Question[]; onClose: () => void }) {
  const { review } = useStore()
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'answer' | 'result'>('ask')
  const [wins, setWins] = useState(0)
  const [lastResult, setLastResult] = useState<'win' | 'retry'>('win')
  const [finished, setFinished] = useState(false)

  const q = items[idx]
  const meta = errorMeta(q?.errorType ?? 'careless')

  const answer = (r: 'win' | 'retry') => {
    if (!q) return
    review(q.id, r)
    setLastResult(r)
    if (r === 'win') setWins((n) => n + 1)
    setPhase('result')
  }

  const next = () => {
    if (idx + 1 >= items.length) {
      setFinished(true)
      return
    }
    setIdx(idx + 1)
    setPhase('ask')
  }

  if (finished) {
    return (
      <div className="overlay">
        {wins > 0 && <Confetti />}
        <div className="overlay__top">
          <div style={{ flex: 1 }} />
          <button className="iconbtn" onClick={onClose} aria-label="关闭">
            <IconClose size={20} />
          </button>
        </div>
        <div className="overlay__body" style={{ display: 'grid', placeItems: 'center' }}>
          <div style={{ textAlign: 'center' }} className="pop-in">
            <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 18 }}>
              {items.slice(0, 5).map((it, i) => (
                <div key={it.id} style={{ marginLeft: i === 0 ? 0 : -10 }}>
                  <Monster type={it.errorType} size={54} defeated />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 27, fontWeight: 900, letterSpacing: '-0.02em' }}>
              {wins > 0 ? `打败了 ${wins} 只小怪兽！` : '这次先放过它们'}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--muted)', marginTop: 8, lineHeight: 1.7 }}>
              {wins > 0 ? '明天还会有新的任务，记得回来。' : '没关系的，明天再来一次就好。'}
            </div>
          </div>
        </div>
        <div className="overlay__foot">
          <button className="btn btn--primary btn--lg btn--block" onClick={onClose}>
            收工
          </button>
        </div>
      </div>
    )
  }

  if (!q) return null

  const nextInfo = applyReview(q, 'win')

  return (
    <div className="overlay">
      {phase === 'result' && lastResult === 'win' && <Confetti />}
      <div className="overlay__top">
        <button className="iconbtn" onClick={onClose} aria-label="退出复习">
          <IconClose size={20} />
        </button>
        <div className="progress">
          <div
            className="progress__fill"
            style={{
              width: `${Math.max(6, ((idx + (phase === 'result' ? 1 : 0)) / items.length) * 100)}%`,
            }}
          />
        </div>
        <div style={{ fontSize: 13, fontWeight: 900, fontVariantNumeric: 'tabular-nums', flex: 'none' }}>
          {idx + 1}/{items.length}
        </div>
      </div>

      <div className="overlay__body">
        <div className="centerfill">
          {phase === 'result' ? (
          <div style={{ display: 'grid', placeItems: 'center', paddingTop: 20 }}>
            <div className="pop-in" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <Monster type={q.errorType} size={116} defeated={lastResult === 'win'} />
              </div>
              <div className="win-banner">
                <div className="win-banner__t">
                  {lastResult === 'win' ? '打败一只！' : '这只还挺顽强'}
                </div>
                <div className="win-banner__s">
                  {lastResult === 'win'
                    ? nextInfo.stage >= 5
                      ? '已经完全掌握，从队列里毕业了'
                      : `下次复习：${relativeDay(nextInfo.nextReviewAt)}`
                    : '明天它会再来找你'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Monster type={q.errorType} size={38} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 900 }}>
                  第 {idx + 1} 只 · {q.subject}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>
                  {meta.label}
                  {q.points.length > 0 ? ` · ${q.points.join('、')}` : ''}
                </div>
              </div>
            </div>

            <img className="qimg" src={q.image} alt="错题" />

            {phase === 'ask' && (
              <div className="answerpad">
                在纸上重做一遍
                <br />
                做完再点下面的按钮
              </div>
            )}

            {phase === 'answer' && (
              <div className="answer-block">
                {q.answerImage ? (
                  <>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>
                      正确答案
                    </div>
                    <img className="qimg" src={q.answerImage} alt="答案" />
                  </>
                ) : (
                  <div className="card card--flat" style={{ background: '#FFF0D6', textAlign: 'center', fontSize: 13.5, fontWeight: 700, lineHeight: 1.7 }}>
                    没有存答案图，让他自己对一下课本或作业本
                  </div>
                )}
              </div>
            )}
          </>
        )}
        </div>
      </div>

      <div className="overlay__foot">
        {phase === 'ask' && (
          <button className="btn btn--primary btn--lg btn--block" onClick={() => setPhase('answer')}>
            重做完了，看答案
          </button>
        )}
        {phase === 'answer' && (
          <>
            <button className="btn btn--ghost btn--lg" style={{ flex: 1 }} onClick={() => answer('retry')}>
              还不会
            </button>
            <button className="btn btn--green btn--lg" style={{ flex: 1.4 }} onClick={() => answer('win')}>
              打败了
            </button>
          </>
        )}
        {phase === 'result' && (
          <button className="btn btn--primary btn--lg btn--block" onClick={next}>
            {idx + 1 >= items.length ? '完成今天的任务' : '下一只 →'}
          </button>
        )}
      </div>
    </div>
  )
}
