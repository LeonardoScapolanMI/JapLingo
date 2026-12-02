import { db, type AppSettings, type KanjiEntry, type VocabEntry } from './db'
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

export function parseBackup(text: string): BackupFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('The file is not valid JSON.')
  }
  if (!isBackupFile(data)) {
    throw new Error('The file is not a JapLingo backup.')
  }
  return data
}

export async function importBackup(
  backup: BackupFile,
  mode: 'merge' | 'replace',
): Promise<ImportResult> {
  if (mode === 'replace') {
    await db.transaction('rw', db.vocab, db.kanji, db.settings, async () => {
      await db.vocab.clear()
      await db.kanji.clear()
      await db.settings.put({ ...backup.settings, id: 1 })
      await db.vocab.bulkPut(backup.vocab)
      await db.kanji.bulkPut(backup.kanji)
    })
    return {
      addedVocab: backup.vocab.length,
      skippedVocab: 0,
      addedKanji: backup.kanji.length,
      skippedKanji: 0,
    }
  }

  const existingVocabKeys = new Set((await db.vocab.toArray()).map(vocabKey))
  const newVocab = backup.vocab.filter((entry) => !existingVocabKeys.has(vocabKey(entry)))
  const existingKanjiKeys = new Set((await db.kanji.toArray()).map((entry) => entry.character))
  const newKanji = backup.kanji.filter((entry) => !existingKanjiKeys.has(entry.character))

  await db.transaction('rw', db.vocab, db.kanji, async () => {
    await db.vocab.bulkAdd(newVocab.map((entry) => ({ ...entry, id: undefined })))
    await db.kanji.bulkAdd(newKanji.map((entry) => ({ ...entry, id: undefined })))
  })

  return {
    addedVocab: newVocab.length,
    skippedVocab: backup.vocab.length - newVocab.length,
    addedKanji: newKanji.length,
    skippedKanji: backup.kanji.length - newKanji.length,
  }
}

function vocabKey(entry: VocabEntry): string {
  return `${entry.word}|${entry.reading}`
}

function isBackupFile(data: unknown): data is BackupFile {
  if (typeof data !== 'object' || data === null) return false
  const record = data as Record<string, unknown>
  return (
    record.app === 'japlingo' &&
    record.formatVersion === 1 &&
    Array.isArray(record.vocab) &&
    record.vocab.every(isValidVocabEntry) &&
    Array.isArray(record.kanji) &&
    record.kanji.every(isValidKanjiEntry)
  )
}

function isValidVocabEntry(entry: unknown): entry is VocabEntry {
  if (typeof entry !== 'object' || entry === null) return false
  const record = entry as Record<string, unknown>
  return typeof record.word === 'string' && record.word.length > 0
}

function isValidKanjiEntry(entry: unknown): entry is KanjiEntry {
  if (typeof entry !== 'object' || entry === null) return false
  const record = entry as Record<string, unknown>
  return typeof record.character === 'string' && record.character.length > 0
}
