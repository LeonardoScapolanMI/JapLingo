import { useTranslation } from 'react-i18next'

export function Review() {
  const { t } = useTranslation()

  return (
    <main className="page">
      <h1>{t('review.title')}</h1>
      <p>{t('review.empty')}</p>
    </main>
  )
}
