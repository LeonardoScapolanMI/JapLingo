import { useTranslation } from 'react-i18next'

export function Collection() {
  const { t } = useTranslation()

  return (
    <main className="page">
      <h1>{t('collection.title')}</h1>
      <p>{t('collection.empty')}</p>
    </main>
  )
}
