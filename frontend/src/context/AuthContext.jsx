import { createContext, useContext, useState } from 'react'
import * as api from '../api/db'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => api.getSession())

  function signIn(identifier, password) {
    const next = api.login(identifier, password)
    setSession(next)
    return next
  }

  function signUp(form) {
    const next = api.register(form)
    setSession(next)
    return next
  }

  function signOut() {
    api.logout()
    setSession(null)
  }

  function refresh() {
    setSession(api.getSession())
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
