// ProductsPage.jsx
// Product list with search (debounced) + offset/limit pagination.
import useProducts from '../hooks/useProducts'
import { useNotify } from '../context/NotificationContext'
import ProductList from '../components/products/ProductList'
import ProductSearchBar from '../components/products/ProductSearchBar'
import Pagination from '../components/common/Pagination'
import Navbar from '../components/layout/Navbar'
import { useLocation } from 'react-router-dom'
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

  const notify = useNotify()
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
      <Navbar />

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
