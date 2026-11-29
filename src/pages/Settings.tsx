import { useTranslation } from 'react-i18next'
import { setLanguage, type AppLanguage } from '../i18n'

export function Settings() {
  const { t, i18n } = useTranslation()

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
    </main>
  )
}
