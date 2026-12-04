/**
 * UI text. Components read the active language with useT().
 * To add a language: copy en.ts to e.g. nb.ts, type it `export const nb: Messages = { … }`,
 * translate, and provide it with <I18n.Provider value={nb}>.
 */
import { createContext, useContext } from 'react'
import { en } from './en'

export type Messages = typeof en
export const I18n = createContext<Messages>(en)
export const useT = () => useContext(I18n)
