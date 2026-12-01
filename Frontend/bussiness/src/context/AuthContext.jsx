import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getStoredToken, getStoredUser } from '../services/api'
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser)
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const syncSession = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const current = await fetchCurrentUser()
      setUser(current)
    } catch {
      logoutUser()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const token = getStoredToken()
    if (token) {
      fetchCurrentUser()
        .then((current) => {
          if (active) setUser(current)
        })
        .catch(() => {
          if (active) {
            logoutUser()
            setUser(null)
          }
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }
    const handleUnauthorized = () => {
      setUser(null)
    }
    window.addEventListener('niyutam:unauthorized', handleUnauthorized)
    return () => {
      active = false
      window.removeEventListener('niyutam:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    logoutUser()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, syncSession }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
