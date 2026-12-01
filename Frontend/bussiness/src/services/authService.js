import api, { clearStoredSession, setStoredSession } from './api'

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials)
  setStoredSession(data.token, data.user)
  return data
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload)
  setStoredSession(data.token, data.user)
  return data
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me')
  return data
}

export function logoutUser() {
  clearStoredSession()
}
