// AuthContext.jsx
// Authentication state via React Context + useReducer.
// State: { user, accessToken, refreshToken, isAuthenticated }
// Persisted to localStorage so a page refresh keeps the user logged in.
import { createContext, useContext, useCallback, useReducer, useEffect, useMemo } from 'react'
import * as authService from '../api/authService'
import {
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
  clearStoredTokens,
  registerForcedLogout,
} from '../api/axiosClient'

const USER_KEY = 'bts_user'

const initialState = {
  user: null,
  accessToken: getStoredAccessToken() || null,
  refreshToken: getStoredRefreshToken() || null,
  // A stored token means we consider the user authenticated; the user object
  // is then rehydrated from localStorage (or the profile) right after mount.
  isAuthenticated: !!getStoredAccessToken(),
  status: 'idle', // 'idle' | 'loading' | 'authenticated'
}

function reducer(state, action) {
  switch (action.type) {
    case 'AUTHENTICATED':
      return {
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        status: 'authenticated',
      }
    case 'LOGOUT':
      return { ...initialState, isAuthenticated: false, status: 'idle' }
    default:
      return state
  }
}

const AuthContext = createContext(null)

// Best-effort rehydrate on initial mount: if a stored token exists but the
// user object is missing (e.g. first load), fetch the profile. If it fails,
// fall back to a locally cached user (offline safe) or force logout.
function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const login = useCallback(async ({ username, password }, navigate) => {
    // The form labels the field "username" (per the requirement guide), but
    // the real API expects `email`. This is the explicit mapping.
    const { data } = await authService.login({ email: username, password })
    storeTokens({ accessToken: data.access_token, refreshToken: data.refresh_token })

    let user = { email: username }
    try {
      const profile = await authService.getProfile()
      user = profile.data
    } catch {
      // Profile fetch may fail; fall back to cached/derived user info.
      const cached = localStorage.getItem(USER_KEY)
      if (cached) user = JSON.parse(cached)
    }

    localStorage.setItem(USER_KEY, JSON.stringify(user))
    dispatch({
      type: 'AUTHENTICATED',
      payload: { user, accessToken: data.access_token, refreshToken: data.refresh_token },
    })
  }, [])

  const logout = useCallback(() => {
    clearStoredTokens()
    localStorage.removeItem(USER_KEY)
    dispatch({ type: 'LOGOUT' })
  }, [])

  // Rehydrate user from localStorage if tokens exist but user isn't loaded yet.
  useEffect(() => {
    if (state.accessToken && !state.user) {
      const cached = localStorage.getItem(USER_KEY)
      if (cached) {
        const user = JSON.parse(cached)
        dispatch({ type: 'AUTHENTICATED', payload: { ...state, user } })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Register forced-logout callback so the axios interceptor can log us out
  // globally when a token refresh fails (401-refresh cycle).
  useEffect(() => {
    registerForcedLogout(() => {
      localStorage.removeItem(USER_KEY)
      dispatch({ type: 'LOGOUT' })
    })
    return () => registerForcedLogout(null)
  }, [])

  const value = useMemo(
    () => ({
      ...state,
      login,
      logout,
    }),
    [state, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  return useContext(AuthContext)
}

export { AuthContext }
export default AuthProvider
