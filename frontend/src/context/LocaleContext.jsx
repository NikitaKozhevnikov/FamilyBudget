import { createContext, useContext, useState } from 'react'
import { getLocale, setLocale as persistLocale, t as translate } from '../i18n'

const LocaleContext = createContext(null)

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(getLocale())

  function setLocale(next) {
    persistLocale(next)
    setLocaleState(next)
  }

  const value = {
    locale,
    setLocale,
    t: (key, vars) => translate(key, vars)
  }

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  return useContext(LocaleContext)
}
