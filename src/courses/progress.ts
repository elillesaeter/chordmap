/**
 * Lesson progress, kept on this device: the best streak of each quiz (by its order in the lesson)
 * and which "Play" exercises are ticked. A lesson's Test step is done when every quiz has reached
 * a streak of 10; Play is done when every exercise is ticked.
 */
import { useCallback, useEffect, useState } from 'react'

export interface LessonProgress { quiz?: number[]; done?: number[] }
type All = Record<string, LessonProgress>
const KEY = 'chordmap.progress'
export const STREAK_GOAL = 10

/** Read in an effect: pages are pre-rendered without it */
export function useProgress(): [All, (path: string, patch: LessonProgress) => void] {
  const [all, set] = useState<All>({})
  useEffect(() => { try { set(JSON.parse(localStorage.getItem(KEY) || '{}')) } catch { /* private mode or bad data */ } }, [])
  const update = useCallback((path: string, patch: LessonProgress) => set(prev => {
    const next = { ...prev, [path]: { ...prev[path], ...patch } }
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
    return next
  }), [])
  return [all, update]
}

/** Which steps of a lesson are done, given what it contains */
export function lessonStatus(quizzes: number, exercises: number, p: LessonProgress = {}) {
  const test = [...Array(quizzes)].every((_, i) => (p.quiz?.[i] ?? 0) >= STREAK_GOAL)
  const play = (p.done?.length ?? 0) >= exercises
  return { test, play, done: (quizzes > 0 || exercises > 0) && test && play }
}
