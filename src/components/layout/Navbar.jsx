// Navbar.jsx
// Shared top navigation bar. Reads auth state from useAuth() (not localStorage
// directly) so it re-renders automatically when the user logs in/out, and
// conditionally shows:
//   - logged in : user email + "+ Add Product" + Logout
//   - logged out: a Login link
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Button from '../common/Button'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    // logout() clears tokens + resets AuthContext state; the ProtectedRoute /
    // route guards will handle the redirect to /login.
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/products" className="text-xl font-bold text-gray-900">
          BTS<span className="text-brand-600">.id</span>
        </Link>
        <nav className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-gray-500 sm:inline">
                {user?.email || user?.name || 'User'}
              </span>
              <Button variant="secondary" size="sm" onClick={() => navigate('/add-product')}>
                + Add Product
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={() => navigate('/login')}>
              Login
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
