export type ErrorType = 'careless' | 'concept' | 'misread' | 'clueless'

export interface ReviewLog {
  at: number
  result: 'win' | 'retry'
}

export interface Question {
  id: string
  image: string
  answerImage?: string
  subject: string
  errorType: ErrorType
  points: string[]
  note?: string
  /** 0-4 复习阶段，5 表示已掌握 */
  stage: number
  /** 下次复习日的时间戳（当天 0 点） */
  nextReviewAt: number
  createdAt: number
  masteredAt?: number
  logs: ReviewLog[]
}

export interface Settings {
  subjects: string[]
  points: string[]
  lastSubject: string
  childName: string
}

export const ERROR_TYPES: {
  key: ErrorType
  label: string
  short: string
  color: string
  hint: string
}[] = [
  { key: 'careless', label: '粗心看错', short: '粗心', color: 'var(--yellow)', hint: '会做但看错了' },
  { key: 'concept', label: '概念不清', short: '概念', color: 'var(--purple)', hint: '知识点没弄懂' },
  { key: 'misread', label: '没读懂题', short: '读题', color: 'var(--blue)', hint: '不知道题目要什么' },
  { key: 'clueless', label: '真不会做', short: '不会', color: 'var(--pink)', hint: '完全没有思路' },
]

export function errorMeta(key: ErrorType) {
  return ERROR_TYPES.find((t) => t.key === key) ?? ERROR_TYPES[0]
}

export const MAX_STAGE = 5
