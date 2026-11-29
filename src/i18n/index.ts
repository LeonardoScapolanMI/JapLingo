import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en'
import it from './it'

export type AppLanguage = 'en' | 'it'

const STORAGE_KEY = 'japlingo.language'
export const defaultLanguage: AppLanguage = 'en'

export function getSavedLanguage(): AppLanguage {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'it' ? 'it' : 'en'
}

export function setLanguage(lng: AppLanguage): void {
  localStorage.setItem(STORAGE_KEY, lng)
  void i18n.changeLanguage(lng)
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    it: { translation: it },
  },
  lng: getSavedLanguage(),
  fallbackLng: defaultLanguage,
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
