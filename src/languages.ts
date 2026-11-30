export interface LanguageInfo {
  code: string
  /** Native name, shown as-is in pickers and labels. */
  name: string
}

/**
 * Languages that can be configured as translation languages.
 * A small set to start with; extend freely.
 */
export const AVAILABLE_TRANSLATION_LANGUAGES: readonly LanguageInfo[] = [
  { code: 'it', name: 'Italiano' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'pt', name: 'Português' },
]

export function languageName(code: string): string {
  return AVAILABLE_TRANSLATION_LANGUAGES.find((l) => l.code === code)?.name ?? code
}
