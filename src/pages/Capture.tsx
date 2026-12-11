import { useRef, useState } from 'react'
import { useStore } from '../store'
import { Monster } from '../monsters'
import { IconCamera, IconClose, IconPlus } from '../Icons'
import { ERROR_TYPES, type ErrorType } from '../types'
import { fileToCompressedDataURL, uid } from '../image'
import { newQuestionStage } from '../srs'

export default function Capture({ onSaved }: { onSaved: () => void }) {
  const { settings, addQuestion, patchSettings } = useStore()
  const [image, setImage] = useState<string | null>(null)
  const [answerImage, setAnswerImage] = useState<string | null>(null)
  const [subject, setSubject] = useState(settings.lastSubject)
  const [errorType, setErrorType] = useState<ErrorType | null>(null)
  const [points, setPoints] = useState<string[]>([])
  const [newPoint, setNewPoint] = useState('')
  const [addingSubject, setAddingSubject] = useState(false)
  const [newSubject, setNewSubject] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }

  const pick = async (file: File | undefined, target: 'q' | 'a') => {
    if (!file) return
    try {
      const url = await fileToCompressedDataURL(file)
      if (target === 'q') setImage(url)
      else setAnswerImage(url)
    } catch {
      showToast('图片读取失败，换一张试试')
    }
  }

  const togglePoint = (p: string) => {
    setPoints((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))
  }

  const commitPoint = () => {
    const v = newPoint.trim()
    if (!v) return
    if (!points.includes(v)) setPoints([...points, v])
    if (!settings.points.includes(v)) patchSettings({ points: [...settings.points, v] })
    setNewPoint('')
  }

  const commitSubject = () => {
    const v = newSubject.trim()
    if (v) {
      if (!settings.subjects.includes(v)) patchSettings({ subjects: [...settings.subjects, v] })
      setSubject(v)
    }
    setNewSubject('')
    setAddingSubject(false)
  }

  const canSave = Boolean(image && errorType)

  const save = () => {
    if (!image || !errorType) return
    const sched = newQuestionStage()
    addQuestion({
      id: uid(),
      image,
      answerImage: answerImage ?? undefined,
      subject,
      errorType,
      points,
      stage: sched.stage,
      nextReviewAt: sched.nextReviewAt,
      createdAt: Date.now(),
      logs: [],
    })
    patchSettings({ lastSubject: subject })
    setImage(null)
    setAnswerImage(null)
    setPoints([])
    setErrorType(null)
    showToast('已加入复习队列，明天开始出现')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="appbar">
        <div>
          <h1 className="appbar__title">录错题</h1>
          <div className="appbar__sub">拍下来，点三个标签就好</div>
        </div>
        <button className="btn btn--sm btn--ghost" onClick={onSaved}>
          完成
        </button>
      </div>

      <label className="uploader" style={{ marginTop: 14 }}>
        <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0], 'q')} />
        {image ? (
          <>
            <img className="uploader__preview" src={image} alt="错题" />
            <button
              className="uploader__clear"
              onClick={(e) => {
                e.preventDefault()
                setImage(null)
              }}
              aria-label="重新拍"
            >
              <IconClose size={16} />
            </button>
          </>
        ) : (
          <div>
            <div className="uploader__icon">
              <IconCamera size={28} />
            </div>
            <div className="uploader__hint">
              点这里拍照或从相册选
              <br />
              <span style={{ fontSize: 12, opacity: 0.7 }}>一张图 = 一道题</span>
            </div>
          </div>
        )}
      </label>

      <div className="field">
        <div className="field__label">科目</div>
        <div className="chips">
          {settings.subjects.map((s) => (
            <button key={s} className={`chip ${subject === s ? 'is-on' : ''}`} onClick={() => setSubject(s)}>
              {s}
            </button>
          ))}
          {addingSubject ? (
            <input
              className="input"
              style={{ width: 110, padding: '7px 12px', borderRadius: 999, fontSize: 13.5 }}
              autoFocus
              value={newSubject}
              placeholder="新科目"
              onChange={(e) => setNewSubject(e.target.value)}
              onBlur={commitSubject}
              onKeyDown={(e) => e.key === 'Enter' && commitSubject()}
            />
          ) : (
            <button className="chip chip--dashed" onClick={() => setAddingSubject(true)}>
              <IconPlus size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="field">
        <div className="field__label">
          错因 <span>必选 · 决定怪兽种类</span>
        </div>
        <div className="errgrid">
          {ERROR_TYPES.map((t) => {
            const on = errorType === t.key
            return (
              <button
                key={t.key}
                className="errbtn"
                onClick={() => setErrorType(t.key)}
                style={{
                  background: on ? t.color : '#fff',
                  transform: on ? 'translate(2px,2px)' : undefined,
                  boxShadow: on ? '1px 1px 0 var(--ink)' : undefined,
                }}
              >
                <Monster type={t.key} size={34} />
                <div>
                  <div className="errbtn__label">{t.label}</div>
                  <div className="errbtn__hint">{t.hint}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="field">
        <div className="field__label">
          知识点 <span>可留空</span>
        </div>
        <div className="chips">
          {settings.points.map((p) => (
            <button key={p} className={`chip ${points.includes(p) ? 'is-on' : ''}`} onClick={() => togglePoint(p)}>
              {p}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 9 }}>
          <input
            className="input"
            placeholder="输入新知识点后回车"
            style={{ flex: 1, minWidth: 0 }}
            value={newPoint}
            onChange={(e) => setNewPoint(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && commitPoint()}
          />
          <button className="btn btn--sm" style={{ flex: 'none' }} onClick={commitPoint} disabled={!newPoint.trim()}>
            加上
          </button>
        </div>
      </div>

      <div className="field">
        <div className="field__label">
          正确答案 / 解析 <span>选填</span>
        </div>
        <label className="uploader uploader--sm">
          <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0], 'a')} />
          {answerImage ? (
            <>
              <img className="uploader__preview" style={{ maxHeight: 160 }} src={answerImage} alt="答案" />
              <button
                className="uploader__clear"
                onClick={(e) => {
                  e.preventDefault()
                  setAnswerImage(null)
                }}
                aria-label="移除答案"
              >
                <IconClose size={16} />
              </button>
            </>
          ) : (
            <div>
              <div className="uploader__icon">
                <IconPlus size={20} />
              </div>
              <div className="uploader__hint" style={{ fontSize: 12.5 }}>
                拍一张正确答案，复习时能直接对照
              </div>
            </div>
          )}
        </label>
      </div>

      <button
        className="btn btn--primary btn--lg btn--block"
        style={{ marginTop: 26 }}
        disabled={!canSave}
        onClick={save}
      >
        {canSave ? '存进错题本' : '还需要一张图和错因'}
      </button>
      <div
        style={{
          textAlign: 'center',
          fontSize: 11.5,
          fontWeight: 700,
          color: 'var(--muted)',
          marginTop: 10,
        }}
      >
        存下后会在明天进入复习队列
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
