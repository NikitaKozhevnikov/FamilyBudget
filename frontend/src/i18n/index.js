import { ru } from './ru'
import { en } from './en'

const STORAGE_KEY = 'family_budget_locale'
const dictionaries = { ru, en }

let current = 'ru'

function applyDocumentLang() {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current
  }
}

export function initLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && dictionaries[saved]) {
      current = saved
    }
  } catch {
    // localStorage недоступен — остаёмся на русском
  }
  applyDocumentLang()
  return current
}

export function getLocale() {
  return current
}

export function setLocale(locale) {
  if (!dictionaries[locale]) {
    return
  }
  current = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // игнорируем
  }
  applyDocumentLang()
}

export function t(key, vars) {
  const dict = dictionaries[current] || ru
  let text = dict[key]
  if (text === undefined) {
    text = ru[key]
  }
  if (text === undefined) {
    return key
  }
  if (vars) {
    Object.keys(vars).forEach((name) => {
      text = text.split(`{${name}}`).join(String(vars[name]))
    })
  }
  return text
}

initLocale()
