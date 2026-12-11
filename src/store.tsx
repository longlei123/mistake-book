import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, deleteQuestion, loadQuestions, loadSettings, saveQuestion, saveSettings } from './db'
import { applyReview } from './srs'
import { maybeSeed } from './seed'
import type { Question, Settings } from './types'

interface Store {
  questions: Question[]
  settings: Settings
  ready: boolean
  addQuestion: (q: Question) => void
  patchQuestion: (id: string, patch: Partial<Question>) => void
  removeQuestion: (id: string) => void
  review: (id: string, result: 'win' | 'retry') => void
  patchSettings: (patch: Partial<Settings>) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      await maybeSeed()
      const [qs, st] = await Promise.all([loadQuestions(), loadSettings()])
      if (!alive) return
      setQuestions(qs)
      setSettings(st)
      setReady(true)
    })()
    return () => {
      alive = false
    }
  }, [])

  const value = useMemo<Store>(
    () => ({
      questions,
      settings,
      ready,
      addQuestion: (q) => {
        setQuestions((prev) => [q, ...prev])
        void saveQuestion(q)
      },
      patchQuestion: (id, patch) => {
        setQuestions((prev) => {
          const next = prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
          const changed = next.find((q) => q.id === id)
          if (changed) void saveQuestion(changed)
          return next
        })
      },
      removeQuestion: (id) => {
        setQuestions((prev) => prev.filter((q) => q.id !== id))
        void deleteQuestion(id)
      },
      review: (id, result) => {
        setQuestions((prev) => {
          const next = prev.map((q) => {
            if (q.id !== id) return q
            const updated = { ...q, ...applyReview(q, result) }
            void saveQuestion(updated)
            return updated
          })
          return next
        })
      },
      patchSettings: (patch) => {
        setSettings((prev) => {
          const next = { ...prev, ...patch }
          void saveSettings(next)
          return next
        })
      },
    }),
    [questions, settings, ready],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
