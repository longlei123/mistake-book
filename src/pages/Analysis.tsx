import { useStore } from '../store'
import { Monster } from '../monsters'
import { buildInsight, errorBreakdown, streakDays, topPoints, weeklyStats } from '../analysis'
import { isMastered } from '../srs'

export default function Analysis() {
  const { questions } = useStore()
  const active = questions.filter((q) => !isMastered(q))
  const insight = buildInsight(questions)
  const bd = errorBreakdown(active.length > 0 ? active : questions)
  const points = topPoints(questions, 3)
  const stats = weeklyStats(questions)
  const streak = streakDays(questions)
  const mastered = questions.filter(isMastered).length
  const maxPoint = points[0]?.count ?? 1

  if (questions.length === 0) {
    return (
      <>
        <div className="appbar">
          <div>
            <h1 className="appbar__title">分析</h1>
            <div className="appbar__sub">看出他到底弱在哪</div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 20 }}>
          <div className="empty">
            <Monster type="clueless" size={96} />
            <div className="empty__t">还没有数据</div>
            <div className="empty__s">录几道错题，这里就会告诉你薄弱点在哪</div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="appbar">
        <div>
          <h1 className="appbar__title">分析</h1>
          <div className="appbar__sub">
            基于 {active.length} 道待复习题
            {active.length < 5 && ' · 样本还少，结论仅供参考'}
          </div>
        </div>
      </div>

      <div className={`insight insight--${insight.tone}`} style={{ marginTop: 16 }}>
        <div className="insight__tag">结论</div>
        <h3 className="insight__headline">{insight.headline}</h3>
        <p className="insight__detail">{insight.detail}</p>
        <div className="insight__action">
          <span style={{ flex: 'none' }}>→</span>
          <span>{insight.action}</span>
        </div>
      </div>

      <div className="h-sec">
        <h2 className="h-sec__title">本周</h2>
      </div>
      <div className="stat-row">
        <div className="stat">
          <div className="stat__n">{stats.added}</div>
          <div className="stat__l">新增</div>
        </div>
        <div className="stat">
          <div className="stat__n">{stats.defeated}</div>
          <div className="stat__l">打败</div>
        </div>
        <div className="stat">
          <div className="stat__n">{streak}</div>
          <div className="stat__l">连续天数</div>
        </div>
      </div>

      <div className="h-sec">
        <h2 className="h-sec__title">错因分布</h2>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>按待复习题统计</span>
      </div>
      <div className="card">
        {bd.map((b) => (
          <div className="bar-row" key={b.key}>
            <div className="bar-row__name">
              <Monster type={b.key} size={22} />
              {b.short}
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${b.pct}%`, background: b.color }} />
            </div>
            <div className="bar-row__n">{b.count}</div>
          </div>
        ))}
      </div>

      <div className="h-sec">
        <h2 className="h-sec__title">薄弱知识点</h2>
      </div>
      {points.length === 0 ? (
        <div className="card card--flat" style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>
          还没标过知识点。录题时点一下，这里就能看出规律。
        </div>
      ) : (
        <div className="card">
          {points.map((p, i) => (
            <div className="bar-row" key={p.name} style={{ marginBottom: i === points.length - 1 ? 0 : 11 }}>
              <div className="bar-row__name" style={{ width: 96 }}>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 6,
                    background: 'var(--ink)',
                    color: '#fff',
                    fontSize: 10.5,
                    display: 'grid',
                    placeItems: 'center',
                    flex: 'none',
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(p.count / maxPoint) * 100}%`, background: 'var(--yellow)' }}
                />
              </div>
              <div className="bar-row__n">{p.count}</div>
            </div>
          ))}
        </div>
      )}

      <div className="h-sec">
        <h2 className="h-sec__title">掌握进度</h2>
      </div>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
          <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1 }}>{mastered}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
            / {questions.length} 道已完全掌握
          </div>
        </div>
        <div className="bar-track" style={{ height: 24 }}>
          <div
            className="bar-fill"
            style={{
              width: `${questions.length ? (mastered / questions.length) * 100 : 0}%`,
              background: 'var(--green)',
            }}
          />
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginTop: 9, lineHeight: 1.6 }}>
          一道题连续通过 5 次复习（1/3/7/15/30 天）才算掌握。
        </div>
      </div>
    </>
  )
}
