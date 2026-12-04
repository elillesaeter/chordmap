/**
 * UI text. Components read the active language with useT().
 * To add a language: copy en.ts to a new file typed `Messages`, translate it and add it to LANGUAGES.
 */
import { createContext, useContext } from 'react'
import { en } from './en'
import { nb } from './nb'

export type Messages = typeof en
export const LANGUAGES = { en, nb }
export type Lang = keyof typeof LANGUAGES

const STORE = 'chordmap.lang'
/** The saved choice, else English (the terms used in most guitar lessons) */
export function savedLang(): Lang {
  try { const l = localStorage.getItem(STORE); if (l && Object.hasOwn(LANGUAGES, l)) return l as Lang } catch { /* private mode */ }
  return 'en'
}
export function saveLang(l: Lang) { try { localStorage.setItem(STORE, l) } catch { /* private mode */ } }

export const I18n = createContext<{ t: Messages; lang: Lang; setLang: (l: Lang) => void }>({ t: en, lang: 'en', setLang: () => {} })
export const useT = () => useContext(I18n).t
export const useLang = () => useContext(I18n)
