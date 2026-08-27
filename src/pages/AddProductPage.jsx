// AddProductPage.jsx
// Add a new product. Only reachable when authenticated (see ProtectedRoute).
// On success: shows a toast and prepends the new product to the product list
// using the API response directly (no full list re-fetch) via router state.
import { useNavigate } from 'react-router-dom'
import { useNotify } from '../context/NotificationContext'
import ProductForm from '../components/products/ProductForm'
import Navbar from '../components/layout/Navbar'
import { toErrorMessage } from '../utils/errorMessage'

export default function AddProductPage() {
  const navigate = useNavigate()
  const notify = useNotify()

  const handleSuccess = (createdProduct) => {
    notify.success(`Product "${createdProduct.title}" created successfully!`)
    // Pass the newly created product to the products page so it can be added
    // to the local list without re-fetching everything.
    navigate('/products', { replace: true, state: { newProduct: createdProduct } })
  }

  const handleError = (err, explicitMessage) => {
    if (explicitMessage) {
      notify.error(explicitMessage)
      return
    }
    notify.error(toErrorMessage(err, 'Failed to create product.'))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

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
