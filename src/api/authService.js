// authService.js
// All calls related to Authentication (JWT).
//
// NOTE on the "username" -> "email" mapping:
// The recruitment guide labels the login form field as "username", but the
// real Platzi Fake Store API (/auth/login) expects the credential field to
// be named `email`. We therefore keep the UI label "username" and map it to
// `email` here — see LoginPage.jsx where this mapping happens on submit.
//
// Test credentials for development:
//   email: "john@mail.com"
//   password: "changeme"
import axiosClient from './axiosClient'

// POST /auth/login  -> { access_token, refresh_token }
export function login(credentials) {
  // credentials = { email, password } (email is the mapped "username")
  return axiosClient.post('/auth/login', credentials)
}

// GET /auth/profile  -> user object { id, email, name, role, avatar }
// Requires Authorization: Bearer {access_token} (attached by the request
// interceptor automatically).
export function getProfile() {
  return axiosClient.get('/auth/profile')
}

// POST /auth/refresh-token -> { access_token, refresh_token }
export function refreshToken(refreshTokenValue) {
  return axiosClient.post('/auth/refresh-token', { refreshToken: refreshTokenValue })
}
