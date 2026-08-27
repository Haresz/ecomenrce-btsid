// axiosClient.js
// Centralized Axios instance.
//
// - request interceptor : attach `Authorization: Bearer {access_token}`
// - response interceptor: on 401, silently refresh the token via
//   /auth/refresh-token and retry the original request. If the refresh
//   itself fails (refresh_token expired/revoked), force logout and
//   redirect to /login.
import axios from 'axios'

export const BASE_URL = 'https://api.escuelajs.co/api/v1'

const STORAGE_KEYS = {
  accessToken: 'bts_access_token',
  refreshToken: 'bts_refresh_token',
}

// Small in-memory helpers so the interceptor does not depend on React
// context (which may not be mounted yet when a 401 fires).
let onForcedLogout = null

// Registers a callback invoked when forced logout happens.
export function registerForcedLogout(callback) {
  onForcedLogout = callback
}

export function getStoredAccessToken() {
  return localStorage.getItem(STORAGE_KEYS.accessToken)
}

export function getStoredRefreshToken() {
  return localStorage.getItem(STORAGE_KEYS.refreshToken)
}

export function storeTokens({ accessToken, refreshToken }) {
  if (accessToken) localStorage.setItem(STORAGE_KEYS.accessToken, accessToken)
  if (refreshToken) localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken)
}

export function clearStoredTokens() {
  localStorage.removeItem(STORAGE_KEYS.accessToken)
  localStorage.removeItem(STORAGE_KEYS.refreshToken)
}

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ---------------------------------------------------------------------------
// Request interceptor: attach the bearer token if present.
// ---------------------------------------------------------------------------
axiosClient.interceptors.request.use((config) => {
  const accessToken = getStoredAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// ---------------------------------------------------------------------------
// Response interceptor: handle refresh-token flow on 401.
// ---------------------------------------------------------------------------
let isRefreshing = false
let pendingQueue = []

function refirePendingQueue(newAccessToken, error = null) {
  pendingQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error)
    } else {
      resolve(axiosClient({ ...config, headers: { ...config.headers, Authorization: `Bearer ${newAccessToken}` } }))
    }
  })
  pendingQueue = []
}

// Raw axios instance used ONLY for the refresh call so we never re-enter
// the 401/refresh interceptor in an infinite loop.
const rawAxios = axios.create({ baseURL: BASE_URL, headers: { 'Content-Type': 'application/json' } })

async function refreshAccessToken() {
  const refreshToken = getStoredRefreshToken()
  if (!refreshToken) throw new Error('No refresh token available')
  const { data } = await rawAxios.post('/auth/refresh-token', { refreshToken })
  storeTokens({ accessToken: data.access_token, refreshToken: data.refresh_token })
  return data.access_token
}

function forceLogout() {
  clearStoredTokens()
  if (onForcedLogout) onForcedLogout()
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    const isAuthRequest =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh-token')

    // Only attempt the refresh+retry flow for non-auth requests that got a 401.
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRequest) {
      if (isRefreshing) {
        // Another request is already refreshing; queue this one.
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject, config: originalRequest })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const newAccessToken = await refreshAccessToken()
        refirePendingQueue(newAccessToken)
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return axiosClient(originalRequest)
      } catch (refreshError) {
        // Refresh failed — invalid/expired refresh token. Force logout.
        refirePendingQueue(null, refreshError)
        forceLogout()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default axiosClient
