import Dexie, { type EntityTable } from 'dexie'

/** A usage example of a word. Translations are keyed by language code. */
export interface Example {
  japanese: string
  translations: Record<string, string>
}

/** A vocabulary entry. */
export interface VocabEntry {
  id?: number
  word: string
  reading: string
  romaji: string
  translations: Record<string, string>
  examples: Example[]
  tags: string[]
  notes?: string
  createdAt: number
  lastReviewedAt?: number
  reviewCount: number
}

/**
 * A kanji entry.
 * The field set is provisional: see "Open Questions" in docs/design.md.
 */
export interface KanjiEntry {
  id?: number
  character: string
  meanings: string
  readings: string
  notes?: string
  createdAt: number
  lastReviewedAt?: number
  reviewCount: number
}

/** App-wide settings, stored as a single row with id 1. */
export interface AppSettings {
  id?: number
  translationLanguages: string[]
  primaryTranslationLanguage: string
}

export const db = new Dexie('japlingo') as Dexie & {
  vocab: EntityTable<VocabEntry, 'id'>
  kanji: EntityTable<KanjiEntry, 'id'>
  settings: EntityTable<AppSettings, 'id'>
}

db.version(1).stores({
  vocab: '++id, word, lastReviewedAt, createdAt',
  kanji: '++id, character, lastReviewedAt, createdAt',
})

db.version(2).stores({
  vocab: '++id, word, *tags, lastReviewedAt, createdAt',
  settings: 'id',
})
