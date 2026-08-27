// ProductsPage.jsx
// Product list with search (debounced) + offset/limit pagination.
import useProducts from '../hooks/useProducts'
import useAuth from '../hooks/useAuth'
import { useNotify } from '../context/NotificationContext'
import ProductList from '../components/products/ProductList'
import ProductSearchBar from '../components/products/ProductSearchBar'
import Pagination from '../components/common/Pagination'
import Button from '../components/common/Button'
import { useNavigate, useLocation } from 'react-router-dom'
import { toErrorMessage } from '../utils/errorMessage'
import { useEffect, useRef } from 'react'

export default function ProductsPage() {
  const {
    products,
    loading,
    error,
    page,
    totalPages,
    searchTerm,
    setSearchTerm,
    goToPage,
    addProduct,
  } = useProducts()

  const { user, logout } = useAuth()
  const notify = useNotify()
  const navigate = useNavigate()
  const location = useLocation()

  // If we arrived straight from a successful "Add Product", prepend the newly
  // created product to the list using the API response directly instead of
  // re-fetching the entire list.
  const initialNewProduct = location.state?.newProduct
  const handledInitial = useRef(false)
  useEffect(() => {
    if (initialNewProduct && !handledInitial.current) {
      handledInitial.current = true
      addProduct(initialNewProduct)
    }
  }, [initialNewProduct, addProduct])

  useEffect(() => {
    if (error) notify.error(toErrorMessage(error, 'Failed to load products.'))
  }, [error, notify])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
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
            <Button variant="secondary" size="sm" onClick={() => navigate('/add-product')}>
              + Add Product
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/login') }}>
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
            <p className="text-sm text-gray-500">
              Page {page} · {totalPages} page(s)
            </p>
          </div>
          <ProductSearchBar value={searchTerm} onChange={setSearchTerm} />
        </div>

        <ProductList
          products={products}
          loading={loading}
          emptyMessage={searchTerm ? 'No products match your search.' : 'No products available.'}
        />

        <div className="mt-8">
          <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      </main>
    </div>
  )
}
