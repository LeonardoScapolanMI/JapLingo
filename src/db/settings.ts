import { db, type AppSettings } from './db'

const SETTINGS_ID = 1

export const DEFAULT_SETTINGS: AppSettings = {
  id: SETTINGS_ID,
  translationLanguages: ['it', 'en'],
  primaryTranslationLanguage: 'it',
}

export async function getSettings(): Promise<AppSettings> {
  const settings = await db.settings.get(SETTINGS_ID)
  if (settings) return settings
  await db.settings.put(DEFAULT_SETTINGS)
  return DEFAULT_SETTINGS
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await db.settings.put({ ...settings, id: SETTINGS_ID })
}
