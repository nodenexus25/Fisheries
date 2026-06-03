import { useEffect, useMemo, useReducer } from 'react'
import { AppStoreContext, createInitialState, reducer } from './store'

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => createInitialState())

  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('ssff_theme', state.theme)
  }, [state.theme])

  useEffect(() => {
    localStorage.setItem('ssff_thresholds', JSON.stringify(state.thresholds))
  }, [state.thresholds])

  useEffect(() => {
    const t = window.setInterval(() => dispatch({ type: 'tick' }), 4500)
    return () => window.clearInterval(t)
  }, [])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

