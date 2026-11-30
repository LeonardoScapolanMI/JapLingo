import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type AppSettings } from '../db/db'
import { getSettings, saveSettings } from '../db/settings'
import { AVAILABLE_TRANSLATION_LANGUAGES, languageName } from '../languages'
import { setLanguage, type AppLanguage } from '../i18n'

export function Settings() {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState<AppSettings | null>(null)

  useEffect(() => {
    void getSettings().then(setSettings)
  }, [])

  if (!settings) {
    return null
  }

  async function update(next: AppSettings) {
    setSettings(next)
    await saveSettings(next)
  }

  const addable = AVAILABLE_TRANSLATION_LANGUAGES.filter(
    (language) => !settings.translationLanguages.includes(language.code),
  )

  return (
    <main className="page">
      <h1>{t('settings.title')}</h1>

      <label className="field">
        {t('settings.language')}
        <select
          value={i18n.language}
          onChange={(e) => setLanguage(e.target.value as AppLanguage)}
        >
          <option value="en">English</option>
          <option value="it">Italiano</option>
        </select>
      </label>

      <h2>{t('settings.translationLanguages')}</h2>
      <ul className="lang-list">
        {settings.translationLanguages.map((code) => (
          <li key={code} className="lang-row">
            <span>{languageName(code)}</span>
            {code === settings.primaryTranslationLanguage ? (
              <span className="badge">{t('settings.primary')}</span>
            ) : (
              <>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => void update({ ...settings, primaryTranslationLanguage: code })}
                >
                  {t('settings.makePrimary')}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() =>
                    void update({
                      ...settings,
                      translationLanguages: settings.translationLanguages.filter(
                        (lang) => lang !== code,
                      ),
                    })
                  }
                >
                  {t('settings.remove')}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      {addable.length > 0 && (
        <label className="field">
          {t('settings.addLanguage')}
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                void update({
                  ...settings,
                  translationLanguages: [...settings.translationLanguages, e.target.value],
                })
              }
            }}
          >
            <option value="" disabled />
            {addable.map((language) => (
              <option key={language.code} value={language.code}>
                {language.name}
              </option>
            ))}
          </select>
        </label>
      )}
    </main>
  )
}
