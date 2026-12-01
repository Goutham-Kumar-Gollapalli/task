import axios from 'axios'

const TOKEN_STORAGE_KEY = 'niyutam_jwt_token'
const USER_STORAGE_KEY = 'niyutam_user_info'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 20000,
})

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredSession(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || ''
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        clearStoredSession()
        window.dispatchEvent(new CustomEvent('niyutam:unauthorized'))
      }
    }
    return Promise.reject(error)
  }
)

export function extractApiError(error, fallbackMessage = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (!data) {
    return { message: error?.message || fallbackMessage, fieldErrors: {} }
  }
  return {
    message: data.message || fallbackMessage,
    fieldErrors: data.fieldErrors || {},
  }
}

export default api
