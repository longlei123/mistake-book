import { IconClose, IconPrint } from '../Icons'
import { formatDate } from '../image'
import type { Question } from '../types'

export default function Sheet({ items, onClose }: { items: Question[]; onClose: () => void }) {
  const withAnswer = items.filter((q) => q.answerImage)

  return (
    <div className="sheet-wrap">
      <div className="sheet-toolbar">
        <button className="iconbtn" onClick={onClose} aria-label="关闭">
          <IconClose size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800 }}>错题卷 · {items.length} 道</div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>A4 竖版，留白供重做</div>
        </div>
        <button className="btn btn--primary btn--sm" onClick={() => window.print()}>
          <IconPrint size={16} />
          打印
        </button>
      </div>

      <div className="sheet-stage">
        <div className="sheet">
          <div className="sheet__head">
            <div className="sheet__title">错题重做练习</div>
            <div className="sheet__meta">姓名 __________ 日期 {formatDate(Date.now())}</div>
          </div>

          {items.map((q, i) => (
            <div className="sheet__q" key={q.id}>
              <div className="sheet__qno">
                {i + 1}. {q.subject}
                {q.points.length > 0 ? `（${q.points.join('、')}）` : ''}
              </div>
              <img className="sheet__qimg" src={q.image} alt={`第${i + 1}题`} />
              <div className="sheet__blank" />
            </div>
          ))}

          {withAnswer.length > 0 && (
            <div className="sheet__answers">
              <div className="sheet__head">
                <div className="sheet__title">参考答案</div>
                <div className="sheet__meta">家长页 · 建议做完后再对照</div>
              </div>
              {withAnswer.map((q) => (
                <div className="sheet__ans" key={q.id}>
                  <div className="sheet__qno">
                    {items.indexOf(q) + 1}. {q.subject}
                  </div>
                  <img className="sheet__ansimg" src={q.answerImage} alt="答案" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
