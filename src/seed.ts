import { loadQuestions, saveQuestion } from './db'
import { addDays, startOfDay } from './srs'
import type { ErrorType, Question } from './types'

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** 生成一张像作业本的照片，用于本地预览演示数据 */
function paper(title: string, body: string[]) {
  const rows = body
    .map(
      (t, i) =>
        `<text x="88" y="${196 + i * 68}" font-size="44" font-family="KaiTi,STKaiti,serif" fill="#1a1a1a">${esc(
          t,
        )}</text>`,
    )
    .join('')
  const lines = Array.from(
    { length: 10 },
    (_, i) => `<line x1="0" y1="${110 + i * 46}" x2="760" y2="${110 + i * 46}"/>`,
  ).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="520" viewBox="0 0 760 520">
  <rect width="760" height="520" fill="#fdfdfb"/>
  <g stroke="#dbe5f1" stroke-width="2">${lines}</g>
  <line x1="72" y1="0" x2="72" y2="520" stroke="#f2b8b8" stroke-width="2"/>
  <text x="88" y="84" font-size="26" font-family="KaiTi,STKaiti,serif" fill="#9aa2b1">${esc(title)}</text>
  ${rows}
</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const Q_IMG = [
  paper('数学 · 第 3 页', ['23 + 48 = 61', '个位进 1 忘了加']),
  paper('数学 · 练习册', ['56 - 28 = 38', '十位忘记退位']),
  paper('数学 · 口算', ['7 + 9 = 15', '凑十法用错']),
  paper('语文 · 看拼音写词', ['shēng diào', '→ 声调（标错声调）']),
  paper('英语 · 单词', ['apple', '拼成 aple']),
  paper('数学 · 乘法', ['6 × 7 = 42', '口诀不熟，算了很久']),
]

const A_IMG = [
  paper('正确答案', ['23 + 48 = 71', '个位 11 写 1 进 1']),
  paper('正确答案', ['56 - 28 = 28', '退 1 当 10 再减']),
  paper('正确答案', ['7 + 9 = 16', '7 借 3 凑成 10']),
  paper('正确答案', ['shēng diào → 声调', '注意第四声']),
  paper('正确答案', ['apple → 苹果', 'a-p-p-l-e 双写 p']),
  paper('正确答案', ['6 × 7 = 42', '六七四十二']),
]

interface SeedSpec {
  subject: string
  errorType: ErrorType
  points: string[]
  stage: number
  nextReviewAt: number
  createdAt: number
}

export async function maybeSeed() {
  // 演示数据只在明确带 ?seed=1 且本地为空时写入，正式使用不会触发
  if (!location.search.includes('seed')) return
  const existing = await loadQuestions()
  if (existing.length > 0) return

  const today = startOfDay(Date.now())
  const now = Date.now()

  const specs: SeedSpec[] = [
    { subject: '数学', errorType: 'careless', points: ['进位加法'], stage: 1, nextReviewAt: today, createdAt: now - 1 * 86400000 },
    { subject: '数学', errorType: 'concept', points: ['进位加法'], stage: 0, nextReviewAt: today, createdAt: now - 2 * 86400000 },
    { subject: '数学', errorType: 'careless', points: ['进位加法'], stage: 2, nextReviewAt: today, createdAt: now - 3 * 86400000 },
    { subject: '语文', errorType: 'misread', points: ['拼音声调'], stage: 1, nextReviewAt: today, createdAt: now - 4 * 86400000 },
    { subject: '英语', errorType: 'clueless', points: [], stage: 0, nextReviewAt: addDays(today, 1), createdAt: now - 5 * 86400000 },
    { subject: '数学', errorType: 'concept', points: ['乘法口诀'], stage: 5, nextReviewAt: today, createdAt: now - 9 * 86400000 },
  ]

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i]
    const q: Question = {
      id: `demo-${i + 1}`,
      image: Q_IMG[i],
      answerImage: A_IMG[i],
      subject: s.subject,
      errorType: s.errorType,
      points: s.points,
      stage: s.stage,
      nextReviewAt: s.nextReviewAt,
      createdAt: s.createdAt,
      masteredAt: s.stage >= 5 ? now - 86400000 : undefined,
      logs:
        s.stage >= 1
          ? [{ at: now - 86400000, result: 'win' as const }]
          : [],
    }
    await saveQuestion(q)
  }
}
