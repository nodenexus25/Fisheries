import { useContext } from 'react'
import { AppStoreContext } from './store'

export function useAppStore() {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('AppStoreProvider missing')
  return ctx
}

