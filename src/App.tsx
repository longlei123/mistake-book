import { useState } from 'react'
import { IconBook, IconCamera, IconChart, IconToday } from './Icons'
import Today from './pages/Today'
import Capture from './pages/Capture'
import Library from './pages/Library'
import Analysis from './pages/Analysis'
import Review from './components/Review'
import Sheet from './components/Sheet'
import { useStore } from './store'
import { dueQuestions } from './srs'
import type { Question } from './types'

export type Tab = 'today' | 'capture' | 'library' | 'analysis'

export default function App() {
  const { questions } = useStore()
  const [tab, setTab] = useState<Tab>('today')
  const [reviewItems, setReviewItems] = useState<Question[] | null>(null)
  const [printItems, setPrintItems] = useState<Question[] | null>(null)

  const startReview = () => {
    const due = dueQuestions(questions)
    if (due.length > 0) setReviewItems(due)
  }

  return (
    <>
      <div className="shell">
        {tab === 'today' && <Today onStartReview={startReview} goCapture={() => setTab('capture')} />}
        {tab === 'capture' && <Capture onSaved={() => setTab('today')} />}
        {tab === 'library' && <Library onPrint={setPrintItems} />}
        {tab === 'analysis' && <Analysis />}
      </div>

      <nav className="nav">
        <button className={`nav__item ${tab === 'today' ? 'is-active' : ''}`} onClick={() => setTab('today')}>
          <span className="nav__icon">
            <IconToday size={21} />
          </span>
          今日
        </button>
        <button
          className={`nav__item nav__item--capture ${tab === 'capture' ? 'is-active' : ''}`}
          onClick={() => setTab('capture')}
        >
          <span className="nav__icon">
            <IconCamera size={23} />
          </span>
          录题
        </button>
        <button className={`nav__item ${tab === 'library' ? 'is-active' : ''}`} onClick={() => setTab('library')}>
          <span className="nav__icon">
            <IconBook size={21} />
          </span>
          错题库
        </button>
        <button className={`nav__item ${tab === 'analysis' ? 'is-active' : ''}`} onClick={() => setTab('analysis')}>
          <span className="nav__icon">
            <IconChart size={21} />
          </span>
          分析
        </button>
      </nav>

      {reviewItems && (
        <Review items={reviewItems} onClose={() => setReviewItems(null)} />
      )}

      {printItems && <Sheet items={printItems} onClose={() => setPrintItems(null)} />}
    </>
  )
}
