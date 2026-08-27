// LoginPage.jsx
// Login form with "username" + "password" fields (the "username" label comes
// from the requirement guide; it is mapped to `email` when calling the real
// /auth/login endpoint). Inline validation errors, no alert().
import { useState, useEffect } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Button from '../components/common/Button'
import Input from '../components/common/Input'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  // If already logged in (e.g. a refresh while visiting /login), go to products.
  useEffect(() => {
    if (isAuthenticated) navigate('/products', { replace: true })
  }, [isAuthenticated, navigate])

  if (isAuthenticated) return <Navigate to="/products" replace />

  const [form, setForm] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.username.trim()) next.username = 'Username is required'
    if (!form.password) next.password = 'Password is required'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }

    setSubmitting(true)
    try {
      // "username" is intentionally mapped to `email` here — see authService.js.
      await login({ username: form.username.trim(), password: form.password })
      navigate('/products', { replace: true })
    } catch (err) {
      const status = err?.response?.status
      if (status === 401) setServerError('Invalid credentials. Try john@mail.com / changeme.')
      else if (status === 403) setServerError('You do not have permission to log in.')
      else if (status === 400) setServerError('Bad request. Please check your input.')
      else setServerError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">BTS.id</h1>
          <p className="mt-1 text-sm text-gray-500">Sign in to manage products</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="Username"
            name="username"
            required
            autoComplete="username"
            placeholder="Type your username (mapped to email)"
            value={form.username}
            onChange={(e) => setField('username', e.target.value)}
            error={errors.username}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            error={errors.password}
          />

          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
          )}

          <Button type="submit" className="w-full" loading={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-600">
          Test credentials: username <strong>john@mail.com</strong> / password{' '}
          <strong>changeme</strong>
        </p>
      </div>
    </div>
  )
}
