import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { getVerificationStatus } from '../services/businessService'

const RegistrationContext = createContext(null)

export function RegistrationProvider({ children }) {
  const { user } = useAuth()
  const [verification, setVerification] = useState(null)
  const [loadingStatus, setLoadingStatus] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ id: Date.now(), message, type })
  }, [])

  const dismissToast = useCallback(() => {
    setToast(null)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const refreshStatus = useCallback(async () => {
    if (!user || user.role === 'ADMIN') {
      setVerification(null)
      return null
    }
    setLoadingStatus(true)
    try {
      const data = await getVerificationStatus()
      setVerification(data)
      return data
    } catch {
      return null
    } finally {
      setLoadingStatus(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    if (!user || user.role === 'ADMIN') {
      return undefined
    }
    getVerificationStatus()
      .then((data) => {
        if (active) setVerification(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user])

  return (
    <RegistrationContext.Provider
      value={{
        verification: user && user.role !== 'ADMIN' ? verification : null,
        setVerification,
        loadingStatus,
        refreshStatus,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRegistration() {
  const ctx = useContext(RegistrationContext)
  if (!ctx) throw new Error('useRegistration must be used inside RegistrationProvider')
  return ctx
}
