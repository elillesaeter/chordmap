/** Explorer state, shared by its panels through AppContext */
import { createContext, useContext, type MutableRefObject } from 'react'
import type { Chord, Key, ScaleView } from '../../theory/keys'
import type { ModeId } from '../../theory/modes'
import type { Frets, Tuning, TuningId } from '../../theory/tunings'
import type { CagedLetter, VoicingCategory } from '../../theory/voicings'
import type { Alias } from '../../theory/keys'

export type NeckTab = 'scales' | 'caged' | 'triads' | 'notes'
export type LabelChoice = 'name' | 'deg' | 'int'

export interface Quiz { target: { s: number; f: number } | null; score: number; total: number; streak: number; best: number; answer: number | null }

export interface State {
  root: number
  mode: ModeId
  /** Keeps an enharmonic spelling (Gb vs F#) chosen through the signature stepper or a key switch */
  alias: Alias | null
  /** Selected chord; '' or an id missing from the key means the tonic */
  sel: string
  vcat: VoicingCategory
  /** The voicing picked in the Voicings panel, circled on the neck */
  voicing: Frets | null
  neck: NeckTab
  lab: LabelChoice
  view: ScaleView
  /** Selected scale positions (1-based); empty = all */
  pos: number[]
  shape: 'all' | CagedLetter
  overlay: 'none' | 'pent' | 'scale'
  tset: number
  tuning: TuningId
  note: number | 'nat'
  nview: 'explore' | 'quiz'
  qrange: number
  quiz: Quiz
  prog: string[]
  playing: boolean
  click: boolean
  bpm: number
  beats: number
  /** Index of the progression chord playing now, -1 when stopped */
  cur: number
  /** Beat within the bar, for the beat dots */
  beat: number
}

export type Update = (p: Partial<State> | ((s: State) => Partial<State>)) => void

export interface App {
  s: State
  up: Update
  key: Key
  /** The selected chord */
  c: Chord
  tuning: Tuning
  /** Beat counter of the loop/metronome; reset to 0 when the key or progression changes */
  step: MutableRefObject<number>
  select: (id: string) => void
  pickChord: (id: string) => void
  setMode: (m: ModeId, alias?: Alias) => void
  switchKey: (root: number, mode: ModeId) => void
  setTuning: (id: string) => void
  /** The shared beat clock behind the progression loop and the metronome */
  clock: { play: () => void; stop: () => void; toggleClick: () => void; setBpm: (bpm: number) => void; jump: (i: number) => void }
}

export const AppContext = createContext<App>(null!)
export const useApp = () => useContext(AppContext)
