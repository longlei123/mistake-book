import type { Question, Settings } from './types'

const DB_NAME = 'mistake-book'
const DB_VERSION = 1
const STORE_Q = 'questions'
const STORE_META = 'meta'

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_Q)) {
        db.createObjectStore(STORE_Q, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode)
        const req = fn(t.objectStore(store))
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      }),
  )
}

export async function loadQuestions(): Promise<Question[]> {
  const all = await tx<Question[]>(STORE_Q, 'readonly', (s) => s.getAll() as IDBRequest<Question[]>)
  return all.sort((a, b) => b.createdAt - a.createdAt)
}

export async function saveQuestion(q: Question): Promise<void> {
  await tx(STORE_Q, 'readwrite', (s) => s.put(q))
}

export async function deleteQuestion(id: string): Promise<void> {
  await tx(STORE_Q, 'readwrite', (s) => s.delete(id))
}

export const DEFAULT_SETTINGS: Settings = {
  subjects: ['数学', '语文', '英语'],
  points: ['进位加法', '退位减法', '拼音声调', '看图写话', '乘法口诀', '时间计算'],
  lastSubject: '数学',
  childName: '',
}

export async function loadSettings(): Promise<Settings> {
  const s = await tx<Settings | undefined>(STORE_META, 'readonly', (st) => st.get('settings'))
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) }
}

export async function saveSettings(s: Settings): Promise<void> {
  await tx(STORE_META, 'readwrite', (st) => st.put(s, 'settings'))
}
