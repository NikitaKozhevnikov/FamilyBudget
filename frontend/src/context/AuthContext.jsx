import { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../api/db'
import { useLocale } from './LocaleContext'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { t } = useLocale()
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getSession()
      .then((data) => setSession(data))
      .finally(() => setLoading(false))
  }, [])

  async function signIn(identifier, password) {
    const next = await api.login(identifier, password)
    setSession(next)
    return next
  }

  async function signUp(form) {
    const next = await api.register(form)
    setSession(next)
    return next
  }

  function signOut() {
    api.logout()
    setSession(null)
  }

  async function refresh() {
    const next = await api.getSession()
    setSession(next)
  }

  if (loading) {
    return <div className="loading">{t('common.loading')}</div>
  }

  return (
    <AuthContext.Provider value={{ session, signIn, signUp, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
