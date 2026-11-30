import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { VocabForm } from '../components/VocabForm'
import { db, type AppSettings, type VocabEntry } from '../db/db'
import { getSettings } from '../db/settings'

type Editing = { mode: 'new' } | { mode: 'edit'; entry: VocabEntry } | null

export function Collection() {
  const { t } = useTranslation()
  const [words, setWords] = useState<VocabEntry[]>([])
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [editing, setEditing] = useState<Editing>(null)
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  useEffect(() => {
    void reload()
    void getSettings().then(setSettings)
  }, [])

  async function reload() {
    setWords(await db.vocab.orderBy('createdAt').reverse().toArray())
  }

  if (editing && settings) {
    return (
      <VocabForm
        entry={editing.mode === 'edit' ? editing.entry : null}
        settings={settings}
        onDone={() => {
          setEditing(null)
          void reload()
        }}
      />
    )
  }

  const allTags = [...new Set(words.flatMap((w) => w.tags))].sort((a, b) =>
    a.localeCompare(b),
  )
  const visible =
    selectedTags.length === 0
      ? words
      : words.filter((w) => selectedTags.some((tag) => w.tags.includes(tag)))

  return (
    <main className="page">
      <h1>{t('collection.title')}</h1>

      {words.length === 0 ? (
        <p>{t('collection.empty')}</p>
      ) : (
        <>
          {allTags.length > 0 && (
            <div className="chips">
              <button
                type="button"
                className={selectedTags.length === 0 ? 'chip active' : 'chip'}
                onClick={() => setSelectedTags([])}
              >
                {t('collection.all')}
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={selectedTags.includes(tag) ? 'chip active' : 'chip'}
                  onClick={() =>
                    setSelectedTags((current) =>
                      current.includes(tag)
                        ? current.filter((x) => x !== tag)
                        : [...current, tag],
                    )
                  }
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          <ul className="word-list">
            {visible.map((word) => (
              <li key={word.id}>
                <button
                  type="button"
                  className="word-item"
                  onClick={() => setEditing({ mode: 'edit', entry: word })}
                >
                  <span className="word-jp">{word.word}</span>
                  <span className="word-sub">
                    {[word.reading, word.romaji].filter(Boolean).join(' · ')}
                  </span>
                  <span className="word-trans">{formatTranslations(word, settings)}</span>
                  {word.tags.length > 0 && (
                    <span className="word-tags">
                      {word.tags.map((tag) => (
                        <span key={tag} className="mini-tag">
                          {tag}
                        </span>
                      ))}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {visible.length === 0 && <p>{t('collection.noMatches')}</p>}
        </>
      )}

      <button
        type="button"
        className="btn add-word"
        onClick={() => setEditing({ mode: 'new' })}
      >
        {t('collection.addWord')}
      </button>
    </main>
  )
}

function formatTranslations(word: VocabEntry, settings: AppSettings | null): string {
  const entries = Object.entries(word.translations).filter(([, value]) => value.length > 0)
  const primary = settings?.primaryTranslationLanguage
  const ordered = [...entries].sort(
    (a, b) => Number(b[0] === primary) - Number(a[0] === primary),
  )
  return ordered.map(([, value]) => value).join(' · ')
}
