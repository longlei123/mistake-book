import { MAX_STAGE, type Question } from './types'

/** 每次复习通过后，到下次复习的间隔（天） */
export const INTERVALS = [1, 3, 7, 15, 30]

export const DAY = 24 * 60 * 60 * 1000

export function startOfDay(ts: number = Date.now()): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function addDays(ts: number, days: number): number {
  const d = new Date(ts)
  d.setDate(d.getDate() + days)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function newQuestionStage(now = Date.now()) {
  return { stage: 0, nextReviewAt: addDays(startOfDay(now), INTERVALS[0]) }
}

/** 复习判定后返回新的排期字段 */
export function applyReview(q: Question, result: 'win' | 'retry', now = Date.now()) {
  const today = startOfDay(now)
  const logs = [...q.logs, { at: now, result }]

  if (result === 'retry') {
    return { stage: 0, nextReviewAt: addDays(today, 1), masteredAt: undefined, logs }
  }

  const nextStage = Math.min(q.stage + 1, MAX_STAGE)
  if (nextStage >= MAX_STAGE) {
    return { stage: MAX_STAGE, nextReviewAt: today, masteredAt: now, logs }
  }
  return { stage: nextStage, nextReviewAt: addDays(today, INTERVALS[nextStage]), masteredAt: undefined, logs }
}

export function isMastered(q: Question) {
  return q.stage >= MAX_STAGE
}

export function isDue(q: Question, now = Date.now()) {
  return !isMastered(q) && q.nextReviewAt <= startOfDay(now)
}

export function dueQuestions(questions: Question[], now = Date.now()) {
  return questions.filter((q) => isDue(q, now)).sort((a, b) => a.nextReviewAt - b.nextReviewAt)
}

/** 明日待复习数量 */
export function tomorrowCount(questions: Question[], now = Date.now()) {
  const tomorrow = addDays(startOfDay(now), 1)
  return questions.filter((q) => !isMastered(q) && q.nextReviewAt === tomorrow).length
}

export function stageLabel(stage: number) {
  if (stage >= MAX_STAGE) return '已掌握'
  return ['刚录入', '第 1 关', '第 2 关', '第 3 关', '第 4 关'][stage] ?? '复习中'
}
