import axios from 'axios'
import { clearToken, getToken } from '../auth/tokenStorage'

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined

export const http = axios.create({
  // Default to SAV.Gateway.Api (5050). Port 6000 is blocked by browsers.
  baseURL: apiBaseUrl ?? 'http://localhost:5050',
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    // If token is invalid/expired, clear and force re-login.
    if (err?.response?.status === 401) {
      clearToken()
      if (typeof window !== 'undefined') {
        window.location.assign('/login')
      }
    }
    return Promise.reject(err)
  },
)
