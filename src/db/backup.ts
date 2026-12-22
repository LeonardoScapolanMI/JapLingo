import { db, type AppSettings, type Example, type KanjiEntry, type VocabEntry } from './db'
import { getSettings } from './settings'

/** The shape of a JapLingo backup file. */
export interface BackupFile {
  app: 'japlingo'
  formatVersion: 1
  exportedAt: string
  settings: AppSettings
  vocab: VocabEntry[]
  kanji: KanjiEntry[]
}

/**
 * Anything the import accepts: a full backup, or a bare list of words
 * (a JSON array in the same shape as the backup's vocab portion).
 */
export type ImportFile =
  | { kind: 'backup'; settings: AppSettings; vocab: VocabEntry[]; kanji: KanjiEntry[] }
  | { kind: 'words'; settings: null; vocab: VocabEntry[]; kanji: [] }

export interface ImportResult {
  addedVocab: number
  skippedVocab: number
  addedKanji: number
  skippedKanji: number
}

export async function buildBackup(): Promise<BackupFile> {
  const [settings, vocab, kanji] = await Promise.all([
    getSettings(),
    db.vocab.toArray(),
    db.kanji.toArray(),
  ])
  return {
    app: 'japlingo',
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    settings,
    vocab,
    kanji,
  }
}

export function downloadBackup(backup: BackupFile): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `japlingo-backup-${backup.exportedAt.slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

/**
 * Parses an import file: either a full backup or a bare word list.
 * Word entries only need `word`; every other field is defaulted when missing,
 * so hand-written lists stay valid.
 */
export function parseImportFile(text: string): ImportFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('The file is not valid JSON.')
  }
  if (isWordList(data)) {
    return { kind: 'words', settings: null, kanji: [], vocab: data.map(normalizeVocabEntry) }
  }
  if (isBackupFile(data)) {
    return {
      kind: 'backup',
      settings: data.settings,
      kanji: data.kanji,
      vocab: data.vocab.map(normalizeVocabEntry),
    }
  }
  throw new Error('The file is not a JapLingo backup or a word list.')
}

export async function importData(
  file: ImportFile,
  mode: 'merge' | 'replace',
): Promise<ImportResult> {
  if (mode === 'replace') {
    if (file.kind === 'backup') {
      await db.transaction('rw', db.vocab, db.kanji, db.settings, async () => {
        await db.vocab.clear()
        await db.kanji.clear()
        await db.settings.put({ ...file.settings, id: 1 })
        await db.vocab.bulkPut(file.vocab)
        await db.kanji.bulkPut(file.kanji)
      })
      return {
        addedVocab: file.vocab.length,
        skippedVocab: 0,
        addedKanji: file.kanji.length,
        skippedKanji: 0,
      }
    }
    // A bare word list replaces the vocabulary only; kanji and settings are kept.
    await db.transaction('rw', db.vocab, async () => {
      await db.vocab.clear()
      await db.vocab.bulkPut(file.vocab)
    })
    return { addedVocab: file.vocab.length, skippedVocab: 0, addedKanji: 0, skippedKanji: 0 }
  }

  const existingVocabKeys = new Set((await db.vocab.toArray()).map(vocabKey))
  const newVocab = file.vocab.filter((entry) => !existingVocabKeys.has(vocabKey(entry)))
  const existingKanjiKeys = new Set((await db.kanji.toArray()).map((entry) => entry.character))
  const newKanji = file.kanji.filter((entry) => !existingKanjiKeys.has(entry.character))

  await db.transaction('rw', db.vocab, db.kanji, async () => {
    await db.vocab.bulkAdd(newVocab.map((entry) => ({ ...entry, id: undefined })))
    await db.kanji.bulkAdd(newKanji.map((entry) => ({ ...entry, id: undefined })))
  })

  return {
    addedVocab: newVocab.length,
    skippedVocab: file.vocab.length - newVocab.length,
    addedKanji: newKanji.length,
    skippedKanji: file.kanji.length - newKanji.length,
  }
}

function vocabKey(entry: VocabEntry): string {
  return `${entry.word}|${entry.reading}`
}

/** A word entry as it may appear in an imported file: only `word` is guaranteed. */
type RawVocabEntry = Partial<VocabEntry> & Pick<VocabEntry, 'word'>

/** Fills in every field a hand-written entry may be missing. */
function normalizeVocabEntry(entry: RawVocabEntry): VocabEntry {
  return {
    id: entry.id,
    word: entry.word,
    reading: entry.reading ?? '',
    romaji: entry.romaji ?? '',
    translations: normalizeTranslations(entry.translations),
    examples: Array.isArray(entry.examples)
      ? entry.examples.filter(isExampleShaped).map(normalizeExample)
      : [],
    tags: Array.isArray(entry.tags)
      ? entry.tags.filter((tag): tag is string => typeof tag === 'string')
      : [],
    notes: entry.notes,
    createdAt: entry.createdAt ?? Date.now(),
    lastReviewedAt: entry.lastReviewedAt,
    reviewCount: entry.reviewCount ?? 0,
  }
}

function normalizeExample(example: Example): Example {
  return {
    japanese: example.japanese,
    translations: normalizeTranslations(example.translations),
  }
}

function normalizeTranslations(translations: unknown): Record<string, string> {
  if (typeof translations !== 'object' || translations === null) return {}
  return Object.fromEntries(
    Object.entries(translations).filter(([, value]) => typeof value === 'string'),
  )
}

function isWordList(data: unknown): data is RawVocabEntry[] {
  return Array.isArray(data) && data.every(isVocabShaped)
}

function isBackupFile(data: unknown): data is BackupFile {
  if (typeof data !== 'object' || data === null) return false
  const record = data as Record<string, unknown>
  return (
    record.app === 'japlingo' &&
    record.formatVersion === 1 &&
    isValidSettings(record.settings) &&
    Array.isArray(record.vocab) &&
    record.vocab.every(isVocabShaped) &&
    Array.isArray(record.kanji) &&
    record.kanji.every(isValidKanjiEntry)
  )
}

function isVocabShaped(entry: unknown): entry is RawVocabEntry {
  if (typeof entry !== 'object' || entry === null) return false
  const record = entry as Record<string, unknown>
  return typeof record.word === 'string' && record.word.length > 0
}

function isExampleShaped(example: unknown): example is Example {
  if (typeof example !== 'object' || example === null) return false
  const record = example as Record<string, unknown>
  return typeof record.japanese === 'string' && record.japanese.length > 0
}

function isValidSettings(data: unknown): data is AppSettings {
  if (typeof data !== 'object' || data === null) return false
  const record = data as Record<string, unknown>
  return (
    Array.isArray(record.translationLanguages) &&
    record.translationLanguages.every((code) => typeof code === 'string') &&
    typeof record.primaryTranslationLanguage === 'string'
  )
}

function isValidKanjiEntry(entry: unknown): entry is KanjiEntry {
  if (typeof entry !== 'object' || entry === null) return false
  const record = entry as Record<string, unknown>
  return typeof record.character === 'string' && record.character.length > 0
}
