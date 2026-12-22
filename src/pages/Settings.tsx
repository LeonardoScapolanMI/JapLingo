import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { buildBackup, downloadBackup, importData, parseImportFile } from '../db/backup'
import { type AppSettings } from '../db/db'
import { getSettings, saveSettings } from '../db/settings'
import {
  DEFAULT_WORDLISTS,
  importDefaultWordlist,
  type DefaultWordlist,
} from '../db/wordlists'
import { AVAILABLE_TRANSLATION_LANGUAGES, languageName } from '../languages'
import { setLanguage, type AppLanguage } from '../i18n'

export function Settings() {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [message, setMessage] = useState('')
  const [busyWordlist, setBusyWordlist] = useState<string | null>(null)
  const mergeInputRef = useRef<HTMLInputElement>(null)
  const replaceInputRef = useRef<HTMLInputElement>(null)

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

  async function handleExport() {
    downloadBackup(await buildBackup())
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>, mode: 'merge' | 'replace') {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const importFile = parseImportFile(await file.text())
      const confirmKey =
        importFile.kind === 'backup' ? 'settings.replaceConfirm' : 'settings.replaceWordsConfirm'
      if (mode === 'replace' && !window.confirm(t(confirmKey))) return
      const result = await importData(importFile, mode)
      setMessage(
        t('settings.importResult', { added: result.addedVocab, skipped: result.skippedVocab }),
      )
      void getSettings().then(setSettings)
    } catch {
      setMessage(t('settings.importError'))
    }
  }

  async function handleImportWordlist(list: DefaultWordlist) {
    setBusyWordlist(list.id)
    try {
      const result = await importDefaultWordlist(list)
      setMessage(
        t('settings.wordlistImportResult', {
          list: t(`wordlists.${list.id}.name`),
          added: result.addedVocab,
          skipped: result.skippedVocab,
        }),
      )
    } catch {
      setMessage(t('settings.wordlistImportError'))
    } finally {
      setBusyWordlist(null)
    }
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

      <h2>{t('settings.data')}</h2>
      <div className="data-actions">
        <button type="button" className="btn ghost" onClick={() => void handleExport()}>
          {t('settings.export')}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => mergeInputRef.current?.click()}
        >
          {t('settings.importMerge')}
        </button>
        <button
          type="button"
          className="btn danger"
          onClick={() => replaceInputRef.current?.click()}
        >
          {t('settings.importReplace')}
        </button>
      </div>
      <input
        ref={mergeInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => void handleImport(e, 'merge')}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => void handleImport(e, 'replace')}
      />

      <h2>{t('settings.defaultWordlists')}</h2>
      <p className="hint">{t('settings.defaultWordlistsHint')}</p>
      <ul className="wordlist-list">
        {DEFAULT_WORDLISTS.map((list) => (
          <li key={list.id} className="wordlist-row">
            <span>{t(`wordlists.${list.id}.name`)}</span>
            <button
              type="button"
              className="btn ghost"
              disabled={busyWordlist !== null}
              onClick={() => void handleImportWordlist(list)}
            >
              {t('settings.importWordlist')}
            </button>
          </li>
        ))}
      </ul>

      {message && <p className="hint data-message">{message}</p>}
    </main>
  )
}
