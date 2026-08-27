// AddProductPage.jsx
// Add a new product. Only reachable when authenticated (see ProtectedRoute).
// On success: shows a toast and prepends the new product to the product list
// using the API response directly (no full list re-fetch) via router state.
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { useNotify } from '../context/NotificationContext'
import ProductForm from '../components/products/ProductForm'
import Button from '../components/common/Button'
import { toErrorMessage } from '../utils/errorMessage'

export default function AddProductPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const notify = useNotify()

  const handleSuccess = (createdProduct) => {
    notify.success(`Product "${createdProduct.title}" created successfully!`)
    // Pass the newly created product to the products page so it can be added
    // to the local list without re-fetching everything.
    navigate('/products', { replace: true, state: { newProduct: createdProduct } })
  }

  const handleError = (err) => {
    notify.error(toErrorMessage(err, 'Failed to create product.'))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="text-xl font-bold text-gray-900"
          >
            BTS<span className="text-brand-600">.id</span>
          </button>
          <nav className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-500 sm:inline">
              {user?.email || user?.name || 'User'}
            </span>
            <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/login') }}>
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="mb-4 text-sm text-brand-600 hover:underline"
        >
          ← Back to products
        </button>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="mb-6 text-sm text-gray-500">
          Fill in the details below. The product will be added to the catalog.
        </p>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <ProductForm onSuccess={handleSuccess} onError={handleError} />
        </div>
      </main>
    </div>
  )
}
