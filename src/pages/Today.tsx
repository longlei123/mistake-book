import { useStore } from '../store'
import { Monster } from '../monsters'
import { buildInsight, streakDays, weeklyStats } from '../analysis'
import { dueQuestions, stageLabel, tomorrowCount } from '../srs'
import { errorMeta } from '../types'

function todayLabel() {
  const d = new Date()
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

export default function Today({
  onStartReview,
  goCapture,
}: {
  onStartReview: () => void
  goCapture: () => void
}) {
  const { questions } = useStore()
  const due = dueQuestions(questions)
  const tomorrow = tomorrowCount(questions)
  const insight = buildInsight(questions)
  const streak = streakDays(questions)
  const stats = weeklyStats(questions)
  const preview = due.slice(0, 4)

  if (questions.length === 0) {
    return (
      <>
        <div className="appbar">
          <div>
            <h1 className="appbar__title">错题小怪兽</h1>
            <div className="appbar__sub">今天 · {todayLabel()}</div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 20 }}>
          <div className="empty">
            <div className="floaty" style={{ display: 'inline-block' }}>
              <Monster type="concept" size={118} />
            </div>
            <div className="empty__t">还没有小怪兽</div>
            <div className="empty__s">
              拍下第一道错题，
              <br />
              它就会出现在这里，等你来打败。
            </div>
            <button className="btn btn--primary btn--lg" style={{ marginTop: 20 }} onClick={goCapture}>
              拍第一道错题
            </button>
          </div>
        </div>
        <div className="h-sec">
          <h2 className="h-sec__title">怎么用</h2>
        </div>
        <div className="card card--flat" style={{ background: '#fff', lineHeight: 1.9, fontSize: 13.5, fontWeight: 600 }}>
          <div>① 家长拍照录题，顺手点三个标签</div>
          <div>② 系统自动排复习，第二天开始出现</div>
          <div>③ 孩子在纸上重做，做对了就「打败」</div>
          <div>④ 分析页会告诉你他到底弱在哪</div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="appbar">
        <div>
          <h1 className="appbar__title">错题小怪兽</h1>
          <div className="appbar__sub">今天 · {todayLabel()}</div>
        </div>
        {streak > 0 && (
          <div className="tag tag--fill" style={{ padding: '6px 11px', fontSize: 12 }}>
            连续 {streak} 天
          </div>
        )}
      </div>

      <div className="hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div className="hero__label">今天要打败</div>
            <div className="hero__num">
              {due.length}
              <small>只小怪兽</small>
            </div>
            <div className="hero__desc">
              {due.length > 0
                ? tomorrow > 0
                  ? `明天还有 ${tomorrow} 只排队`
                  : '打完今天就清空了'
                : '今天没有任务，休息一下'}
            </div>
          </div>
          <div className="floaty" style={{ marginTop: 2 }}>
            <Monster type={due[0]?.errorType ?? 'concept'} size={66} />
          </div>
        </div>
        <div className="hero__actions">
          <button className="btn btn--sm" onClick={onStartReview} disabled={due.length === 0}>
            {due.length > 0 ? '开始复习' : '已完成'}
          </button>
          <button className="btn btn--sm" onClick={goCapture}>
            拍一道
          </button>
        </div>
      </div>

      <div className="h-sec">
        <h2 className="h-sec__title">最该关注</h2>
      </div>
      <div className={`insight insight--${insight.tone}`}>
        <div className="insight__tag">本周薄弱点</div>
        <h3 className="insight__headline">{insight.headline}</h3>
        <p className="insight__detail">{insight.detail}</p>
        <div className="insight__action">
          <span style={{ flex: 'none' }}>→</span>
          <span>{insight.action}</span>
        </div>
      </div>

      {preview.length > 0 && (
        <>
          <div className="h-sec">
            <h2 className="h-sec__title">今日任务</h2>
            {due.length > preview.length && (
              <button className="h-sec__more" onClick={onStartReview}>
                全部 {due.length} 道
              </button>
            )}
          </div>
          {preview.map((q) => {
            const meta = errorMeta(q.errorType)
            return (
              <div className="task" key={q.id} onClick={onStartReview}>
                <img className="task__thumb" src={q.image} alt="" />
                <div className="task__body">
                  <div className="task__title">
                    {q.subject}
                    <span className="tag">{meta.short}</span>
                  </div>
                  <div className="task__meta">
                    <span>{q.points[0] ?? '未标知识点'}</span>
                    <span>·</span>
                    <span>{stageLabel(q.stage)}</span>
                  </div>
                </div>
                <Monster type={q.errorType} size={36} />
              </div>
            )
          })}
        </>
      )}

      <div className="h-sec">
        <h2 className="h-sec__title">本周进度</h2>
      </div>
      <div className="stat-row">
        <div className="stat">
          <div className="stat__n">{stats.added}</div>
          <div className="stat__l">新增错题</div>
        </div>
        <div className="stat">
          <div className="stat__n">{stats.defeated}</div>
          <div className="stat__l">打败次数</div>
        </div>
        <div className="stat">
          <div className="stat__n">{stats.mastered}</div>
          <div className="stat__l">完全掌握</div>
        </div>
      </div>
    </>
  )
}
