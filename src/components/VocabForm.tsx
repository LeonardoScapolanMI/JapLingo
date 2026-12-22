import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { isKanji, toRomaji } from 'wanakana'
import { db, type AppSettings, type Example, type VocabEntry } from '../db/db'
import { languageName } from '../languages'

interface Props {
  entry: VocabEntry | null
  settings: AppSettings
  onDone: () => void
}

export function VocabForm({ entry, settings, onDone }: Props) {
  const { t } = useTranslation()

  const [word, setWord] = useState(entry?.word ?? '')
  const [reading, setReading] = useState(entry?.reading ?? '')
  const [romaji, setRomaji] = useState(entry?.romaji ?? '')
  const [romajiManual, setRomajiManual] = useState(false)
  const [translations, setTranslations] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const lang of settings.translationLanguages) {
      initial[lang] = entry?.translations[lang] ?? ''
    }
    return initial
  })
  const [examples, setExamples] = useState<Example[]>(
    (entry?.examples ?? []).map((example) => ({
      japanese: example.japanese,
      translations: { ...example.translations },
    })),
  )
  const [tags, setTags] = useState(entry?.tags.join(', ') ?? '')
  const [notes, setNotes] = useState(entry?.notes ?? '')

  const hasKanji = [...word].some((char) => isKanji(char))

  function updateWord(value: string) {
    setWord(value)
    if (romajiManual) return
    const source = [...value].some((char) => isKanji(char)) ? reading : value
    setRomaji(source ? toRomaji(source) : '')
  }

  function updateReading(value: string) {
    setReading(value)
    if (!romajiManual) setRomaji(value ? toRomaji(value) : '')
  }

  function updateExample(index: number, patch: Partial<Example>) {
    setExamples(examples.map((example, i) => (i === index ? { ...example, ...patch } : example)))
  }

  function addExample() {
    const seed: Record<string, string> = {}
    for (const lang of settings.translationLanguages) seed[lang] = ''
    setExamples([...examples, { japanese: '', translations: seed }])
  }

  function removeExample(index: number) {
    setExamples(examples.filter((_, i) => i !== index))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const now = Date.now()
    await db.vocab.put({
      id: entry?.id,
      word: word.trim(),
      reading: hasKanji ? reading.trim() : '',
      romaji: romaji.trim(),
      translations: trimValues(translations),
      examples: examples.map((example) => ({
        japanese: example.japanese.trim(),
        translations: trimValues(example.translations),
      })),
      tags: [...new Set(tags.split(',').map((tag) => tag.trim()).filter(Boolean))],
      notes: notes.trim() || undefined,
      createdAt: entry?.createdAt ?? now,
      lastReviewedAt: entry?.lastReviewedAt,
      reviewCount: entry?.reviewCount ?? 0,
    })
    onDone()
  }

  async function handleDelete() {
    if (!entry?.id) return
    if (!window.confirm(t('form.deleteConfirm'))) return
    await db.vocab.delete(entry.id)
    onDone()
  }

  return (
    <main className="page">
      <h1>{entry ? t('form.editTitle') : t('form.addTitle')}</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field stacked">
          {t('form.word')}
          <input value={word} onChange={(e) => updateWord(e.target.value)} required />
        </label>

        {hasKanji && (
          <label className="field stacked">
            {t('form.reading')}
            <input value={reading} onChange={(e) => updateReading(e.target.value)} required />
          </label>
        )}

        <label className="field stacked">
          {t('form.romaji')}
          <input
            value={romaji}
            onChange={(e) => {
              setRomajiManual(true)
              setRomaji(e.target.value)
            }}
            required
          />
        </label>

        {settings.translationLanguages.map((lang) => (
          <label className="field stacked" key={lang}>
            <span className="label-row">
              {t('form.translation', { language: languageName(lang) })}
              {lang === settings.primaryTranslationLanguage && (
                <span className="badge">{t('settings.primary')}</span>
              )}
            </span>
            <input
              value={translations[lang] ?? ''}
              onChange={(e) => setTranslations({ ...translations, [lang]: e.target.value })}
              required={lang === settings.primaryTranslationLanguage}
            />
          </label>
        ))}

        <div className="form-section">
          <h2>{t('form.examples')}</h2>
          {examples.length === 0 && <p className="hint">{t('form.noExamples')}</p>}
          {examples.map((example, index) => (
            <div className="example" key={index}>
              <label className="field stacked">
                {t('form.exampleSentence')}
                <input
                  value={example.japanese}
                  onChange={(e) => updateExample(index, { japanese: e.target.value })}
                  required
                />
              </label>
              {settings.translationLanguages.map((lang) => (
                <label className="field stacked" key={lang}>
                  <span className="label-row">
                    {t('form.translation', { language: languageName(lang) })}
                    {lang === settings.primaryTranslationLanguage && (
                      <span className="badge">{t('settings.primary')}</span>
                    )}
                  </span>
                  <input
                    value={example.translations[lang] ?? ''}
                    onChange={(e) =>
                      updateExample(index, {
                        translations: { ...example.translations, [lang]: e.target.value },
                      })
                    }
                    required={lang === settings.primaryTranslationLanguage}
                  />
                </label>
              ))}
              <button type="button" className="btn ghost" onClick={() => removeExample(index)}>
                {t('form.removeExample')}
              </button>
            </div>
          ))}
          <button type="button" className="btn ghost" onClick={addExample}>
            {t('form.addExample')}
          </button>
        </div>

        <label className="field stacked">
          {t('form.tags')}
          <input value={tags} onChange={(e) => setTags(e.target.value)} />
        </label>

        <label className="field stacked">
          {t('form.notes')}
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn">
            {t('form.save')}
          </button>
          <button type="button" className="btn ghost" onClick={onDone}>
            {t('form.cancel')}
          </button>
          {entry && (
            <button type="button" className="btn danger" onClick={() => void handleDelete()}>
              {t('form.delete')}
            </button>
          )}
        </div>
      </form>
    </main>
  )
}

function trimValues(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(values).map(([lang, value]) => [lang, value.trim()]))
}
