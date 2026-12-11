import { ERROR_TYPES, type ErrorType, type Question } from './types'
import { DAY, isMastered, startOfDay } from './srs'

export interface Breakdown {
  key: ErrorType
  label: string
  short: string
  color: string
  count: number
  pct: number
}

export function errorBreakdown(questions: Question[]): Breakdown[] {
  const total = questions.length || 1
  return ERROR_TYPES.map((t) => {
    const count = questions.filter((q) => q.errorType === t.key).length
    return {
      key: t.key,
      label: t.label,
      short: t.short,
      color: t.color,
      count,
      pct: Math.round((count / total) * 100),
    }
  }).sort((a, b) => b.count - a.count)
}

export interface PointStat {
  name: string
  count: number
  subject: string
}

export function topPoints(questions: Question[], n = 3): PointStat[] {
  const map = new Map<string, PointStat>()
  for (const q of questions) {
    for (const p of q.points) {
      const cur = map.get(p)
      if (cur) cur.count += 1
      else map.set(p, { name: p, count: 1, subject: q.subject })
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, n)
}

export interface Insight {
  headline: string
  detail: string
  action: string
  tone: 'good' | 'warn' | 'calm'
}

/**
 * 生成一句人话结论。
 * 样本少时措辞保守，避免用少量数据下过硬的判断。
 */
export function buildInsight(questions: Question[]): Insight {
  const active = questions.filter((q) => !isMastered(q))
  const recent = [...active].sort((a, b) => b.createdAt - a.createdAt).slice(0, 10)

  if (questions.length === 0) {
    return {
      headline: '还没有错题',
      detail: '拍第一道错题，小怪兽就会出现在这里。',
      action: '点下方「录题」开始',
      tone: 'calm',
    }
  }

  if (recent.length < 3) {
    return {
      headline: '错题还太少，看不出规律',
      detail: `现在只有 ${recent.length} 道待复习的题，再多录几道就能找到薄弱点了。`,
      action: '继续拍照录入',
      tone: 'calm',
    }
  }

  const points = topPoints(recent, 1)
  const top = points[0]
  const share = top ? top.count / recent.length : 0

  if (top && top.count >= 3 && share >= 0.34) {
    return {
      headline: `「${top.name}」反复出错`,
      detail: `最近 ${recent.length} 道错题里，有 ${top.count} 道都栽在这个知识点上。`,
      action: `建议这周专门练 10 道「${top.name}」`,
      tone: 'warn',
    }
  }

  const bd = errorBreakdown(recent)
  const topErr = bd[0]
  const errShare = topErr.count / recent.length

  if (topErr.count >= 3 && errShare >= 0.45) {
    const advice: Record<ErrorType, string> = {
      careless: '做题时让孩子自己圈出关键词，做完先自查一遍',
      concept: '把这类题的知识点重新讲一遍，再让他自己复述',
      misread: '读题时用手指点着读，读完先说出"题目问什么"',
      clueless: '先降到更简单的同类题，把台阶搭低一点',
    }
    return {
      headline: `大部分是「${topErr.label}」`,
      detail: `最近 ${recent.length} 道里 ${topErr.count} 道属于这一类，问题可能不在知识本身。`,
      action: advice[topErr.key],
      tone: 'warn',
    }
  }

  return {
    headline: '错题分布比较分散',
    detail: `最近 ${recent.length} 道错题涉及 ${new Set(recent.flatMap((q) => q.points)).size || '多个'} 个知识点，暂时没有明显集中。`,
    action: '继续保持，按今天的任务复习就好',
    tone: 'good',
  }
}

export interface WeeklyStats {
  added: number
  defeated: number
  mastered: number
}

export function weeklyStats(questions: Question[]): WeeklyStats {
  const since = startOfDay(Date.now()) - 6 * DAY
  const added = questions.filter((q) => q.createdAt >= since).length
  const defeated = questions.reduce(
    (n, q) => n + q.logs.filter((l) => l.at >= since && l.result === 'win').length,
    0,
  )
  const mastered = questions.filter((q) => q.masteredAt && q.masteredAt >= since).length
  return { added, defeated, mastered }
}

/** 连续打卡天数（有复习通过记录的连续自然日） */
export function streakDays(questions: Question[]): number {
  const days = new Set<number>()
  for (const q of questions) {
    for (const l of q.logs) if (l.result === 'win') days.add(startOfDay(l.at))
  }
  if (days.size === 0) return 0
  let cursor = startOfDay(Date.now())
  if (!days.has(cursor)) {
    cursor -= DAY
    if (!days.has(cursor)) return 0
  }
  let n = 0
  while (days.has(cursor)) {
    n += 1
    cursor -= DAY
  }
  return n
}
