import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { getBudgetData } from '../api/db'
import { useAuth } from './AuthContext'

const BudgetContext = createContext(null)

export function BudgetProvider({ children }) {
  const { session } = useAuth()
  const groupId = session ? session.group.group_id : null
  const [data, setData] = useState(null)
  const [toast, setToast] = useState('')
  const timerRef = useRef(null)

  const reload = useCallback(async () => {
    if (!groupId) {
      setData(null)
      return
    }
    try {
      const next = await getBudgetData(groupId)
      setData(next)
    } catch (err) {
      console.error(err)
    }
  }, [groupId])

  useEffect(() => {
    reload()
  }, [reload])

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  function notify(message) {
    setToast(message)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToast(''), 5000)
  }

  return (
    <BudgetContext.Provider value={{ data, reload, toast, notify }}>
      {children}
    </BudgetContext.Provider>
  )
}

export function useBudget() {
  return useContext(BudgetContext)
}
