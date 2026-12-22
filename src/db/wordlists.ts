import { importData, parseImportFile, type ImportResult } from './backup'

/**
 * A curated starter list bundled with the app.
 * The files live in `public/wordlists` and are served with the app.
 */
export interface DefaultWordlist {
  /** Stable identifier; also the i18n key fragment for the name (`wordlists.<id>.name`). */
  id: string
  /** File name inside `public/wordlists`. */
  file: string
}

/** The starter lists shipped with the app, importable from Settings. */
export const DEFAULT_WORDLISTS: readonly DefaultWordlist[] = [{ id: 'days', file: 'days.json' }]

/**
 * Imports a default wordlist: fetches its file and merges it into the
 * collection, with the same duplicate rules as a word-list import
 * (matched by word + reading, so re-importing is safe).
 */
export async function importDefaultWordlist(list: DefaultWordlist): Promise<ImportResult> {
  const response = await fetch(`${import.meta.env.BASE_URL}wordlists/${list.file}`)
  if (!response.ok) {
    throw new Error(`Could not load the wordlist file "${list.file}".`)
  }
  const importFile = parseImportFile(await response.text())
  return importData(importFile, 'merge')
}
