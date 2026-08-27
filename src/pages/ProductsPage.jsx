// ProductsPage.jsx
// Product list with search (debounced) + offset/limit pagination.
import useProducts from '../hooks/useProducts'
import { useNotify } from '../context/NotificationContext'
import ProductList from '../components/products/ProductList'
import ProductFilters from '../components/products/ProductFilters'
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
    filters,
    activeFilters,
    activeFilterCount,
    setTitle,
    setCategory,
    setPriceMin,
    setPriceMax,
    clearFilters,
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">
            Page {page} · {totalPages} page(s)
          </p>
        </div>

        <ProductFilters
          filters={filters}
          activeFilters={activeFilters}
          activeFilterCount={activeFilterCount}
          setTitle={setTitle}
          setCategory={setCategory}
          setPriceMin={setPriceMin}
          setPriceMax={setPriceMax}
          clearFilters={clearFilters}
        />

        <div className="mt-6">
          <ProductList
            products={products}
            loading={loading}
            emptyMessage={
              activeFilterCount > 0
                ? 'No products match your filters.'
                : 'No products available.'
            }
          />
        </div>

        <div className="mt-8">
          <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      </main>
    </div>
  )
}
