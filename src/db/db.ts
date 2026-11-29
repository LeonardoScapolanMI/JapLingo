import Dexie, { type EntityTable } from 'dexie'

/**
 * A vocabulary entry.
 * The field set is provisional: see "Open Questions" in docs/design.md.
 */
export interface VocabEntry {
  id?: number
  word: string
  reading: string
  meaning: string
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

export const db = new Dexie('japlingo') as Dexie & {
  vocab: EntityTable<VocabEntry, 'id'>
  kanji: EntityTable<KanjiEntry, 'id'>
}

db.version(1).stores({
  vocab: '++id, word, lastReviewedAt, createdAt',
  kanji: '++id, character, lastReviewedAt, createdAt',
})
