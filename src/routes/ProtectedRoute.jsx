// ProtectedRoute.jsx
// Client-side guard: if the user is not authenticated, redirect to /login.
// Used to wrap protected pages (e.g. /add-product).
import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Spinner from '../components/common/Spinner'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  // During initial rehydration the token may exist but the user object isn't
  // loaded yet; show a spinner briefly instead of wrongly redirecting.
  if (isAuthenticated && !user) {
    return <div className="flex min-h-screen items-center justify-center"><Spinner label="Checking session..." /></div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
