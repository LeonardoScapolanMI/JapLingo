import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Collection } from './pages/Collection'
import { Review } from './pages/Review'
import { Settings } from './pages/Settings'

type Tab = 'review' | 'collection' | 'settings'

const tabs: readonly Tab[] = ['review', 'collection', 'settings']

export default function App() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('review')

  return (
    <div className="app">
      <nav className="tabs">
        {tabs.map((key) => (
          <button
            key={key}
            type="button"
            className={tab === key ? 'tab active' : 'tab'}
            onClick={() => setTab(key)}
          >
            {t(`nav.${key}`)}
          </button>
        ))}
      </nav>
      {tab === 'review' && <Review />}
      {tab === 'collection' && <Collection />}
      {tab === 'settings' && <Settings />}
    </div>
  )
}
