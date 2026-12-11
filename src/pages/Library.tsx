import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Monster } from '../monsters'
import { IconCheck, IconClose, IconPrint, IconTrash } from '../Icons'
import { ERROR_TYPES, errorMeta, type ErrorType, type Question } from '../types'
import { isDue, isMastered, stageLabel } from '../srs'
import { relativeDay } from '../image'

type Status = 'all' | 'due' | 'mastered'

export default function Library({ onPrint }: { onPrint: (items: Question[]) => void }) {
  const { questions, removeQuestion } = useStore()
  const [status, setStatus] = useState<Status>('all')
  const [subject, setSubject] = useState<string>('all')
  const [err, setErr] = useState<ErrorType | 'all'>('all')
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [detail, setDetail] = useState<Question | null>(null)

  const subjects = useMemo(() => [...new Set(questions.map((q) => q.subject))], [questions])

  const list = useMemo(() => {
    return questions.filter((q) => {
      if (status === 'due' && !isDue(q)) return false
      if (status === 'mastered' && !isMastered(q)) return false
      if (subject !== 'all' && q.subject !== subject) return false
      if (err !== 'all' && q.errorType !== err) return false
      return true
    })
  }, [questions, status, subject, err])

  const togglePick = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const startPicking = () => {
    setPicking(true)
    setPicked([])
  }

  const cancelPicking = () => {
    setPicking(false)
    setPicked([])
  }

  const generate = () => {
    const items = questions.filter((q) => picked.includes(q.id))
    if (items.length === 0) return
    onPrint(items)
    cancelPicking()
  }

  return (
    <>
      <div className="appbar">
        <div>
          <h1 className="appbar__title">错题库</h1>
          <div className="appbar__sub">共 {questions.length} 道</div>
        </div>
        {picking ? (
          <button className="btn btn--sm btn--ghost" onClick={cancelPicking}>
            取消
          </button>
        ) : (
          <button className="btn btn--sm" onClick={startPicking} disabled={questions.length === 0}>
            <IconPrint size={15} />
            打印
          </button>
        )}
      </div>

      <div className="chips" style={{ marginTop: 14 }}>
        {(
          [
            ['all', '全部'],
            ['due', '待复习'],
            ['mastered', '已掌握'],
          ] as [Status, string][]
        ).map(([k, label]) => (
          <button key={k} className={`chip ${status === k ? 'is-on' : ''}`} onClick={() => setStatus(k)}>
            {label}
          </button>
        ))}
      </div>

      {subjects.length > 1 && (
        <div className="chips chips--scroll" style={{ marginTop: 8 }}>
          <button className={`chip ${subject === 'all' ? 'is-on' : ''}`} onClick={() => setSubject('all')}>
            全部科目
          </button>
          {subjects.map((s) => (
            <button key={s} className={`chip ${subject === s ? 'is-on' : ''}`} onClick={() => setSubject(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chips chips--scroll" style={{ marginTop: 8 }}>
        <button className={`chip ${err === 'all' ? 'is-on' : ''}`} onClick={() => setErr('all')}>
          全部错因
        </button>
        {ERROR_TYPES.map((t) => (
          <button key={t.key} className={`chip ${err === t.key ? 'is-on' : ''}`} onClick={() => setErr(t.key)}>
            {t.short}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card" style={{ marginTop: 18 }}>
          <div className="empty">
            <Monster type="misread" size={92} />
            <div className="empty__t">这里还没有题</div>
            <div className="empty__s">换个筛选条件，或者去录一道新的</div>
          </div>
        </div>
      ) : (
        <div className="grid" style={{ marginTop: 16 }}>
          {list.map((q) => {
            const meta = errorMeta(q.errorType)
            const on = picked.includes(q.id)
            return (
              <div
                key={q.id}
                className={`qcard ${on ? 'is-picked' : ''}`}
                onClick={() => (picking ? togglePick(q.id) : setDetail(q))}
              >
                {picking && (
                  <div className="qcard__pick">
                    <IconCheck size={14} />
                  </div>
                )}
                <img className="qcard__img" src={q.image} alt="" />
                <div className="qcard__body">
                  <div className="qcard__title">
                    {q.subject}
                    <span className="tag" style={{ background: meta.color }}>
                      {meta.short}
                    </span>
                  </div>
                  <div className="qcard__meta">
                    {isMastered(q) ? (
                      <span>已掌握</span>
                    ) : isDue(q) ? (
                      <span style={{ color: 'var(--primary)' }}>今天复习</span>
                    ) : (
                      <span>{relativeDay(q.nextReviewAt)}复习</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {picking && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 78,
            width: '100%',
            maxWidth: 540,
            padding: '10px 18px',
            zIndex: 25,
          }}
        >
          <button className="btn btn--primary btn--lg btn--block" disabled={picked.length === 0} onClick={generate}>
            {picked.length === 0 ? '选几道题' : `生成错题卷（${picked.length} 道）`}
          </button>
        </div>
      )}

      {detail && (
        <div className="overlay" style={{ background: 'rgba(43,43,61,.45)' }} onClick={() => setDetail(null)}>
          <div
            className="overlay__body"
            style={{ display: 'grid', placeItems: 'center', paddingTop: 40 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card pop-in" style={{ width: '100%', maxWidth: 400, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
                <Monster type={detail.errorType} size={34} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 900 }}>
                    {detail.subject} · {errorMeta(detail.errorType).label}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', marginTop: 2 }}>
                    {stageLabel(detail.stage)}
                    {!isMastered(detail) && ` · ${relativeDay(detail.nextReviewAt)}复习`}
                  </div>
                </div>
                <button className="iconbtn" style={{ width: 34, height: 34 }} onClick={() => setDetail(null)}>
                  <IconClose size={16} />
                </button>
              </div>

              <img className="qimg" src={detail.image} alt="错题" />
              {detail.answerImage && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', margin: '10px 0 6px' }}>
                    正确答案
                  </div>
                  <img className="qimg" src={detail.answerImage} alt="答案" />
                </>
              )}

              {detail.points.length > 0 && (
                <div className="chips" style={{ marginTop: 12 }}>
                  {detail.points.map((p) => (
                    <span className="tag tag--fill" key={p}>
                      {p}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button
                  className="btn btn--sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    if (window.confirm('确定删掉这道题吗？')) {
                      removeQuestion(detail.id)
                      setDetail(null)
                    }
                  }}
                >
                  <IconTrash size={15} />
                  删除
                </button>
                <button className="btn btn--sm btn--primary" style={{ flex: 1.4 }} onClick={() => setDetail(null)}>
                  知道了
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
