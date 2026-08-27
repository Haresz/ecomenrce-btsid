// useProducts.js
// Custom hook managing product list state:
//   - fetch with offset/limit pagination
//   - client-side title search (debounced)
//   - addProduct prepends to state WITHOUT a full re-fetch
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getProducts } from '../api/productService'
import useDebounce from './useDebounce'

const PAGE_SIZE = 10

export default function useProducts() {
  const [allProducts, setAllProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Search state
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebounce(searchTerm, 400)

  const fetchPage = useCallback(async (pageNumber) => {
    setLoading(true)
    setError(null)
    try {
      const offset = (pageNumber - 1) * PAGE_SIZE
      const { data } = await getProducts({ offset, limit: PAGE_SIZE })
      setAllProducts(data)
      // The API does not return a total count, so we estimate the number of
      // pages from whether a full page came back.
      setTotal(data.length === PAGE_SIZE ? offset + PAGE_SIZE + 1 : offset + data.length)
      setPage(pageNumber)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Reload current page whenever the debounced search changes so the grid
  // starts at page 1 for a fresh search.
  useEffect(() => {
    setPage(1)
    const offset = 0
    setLoading(true)
    setError(null)
    getProducts({ offset, limit: PAGE_SIZE })
      .then(({ data }) => {
        setAllProducts(data)
        setTotal(data.length === PAGE_SIZE ? PAGE_SIZE + offset + 1 : offset + data.length)
      })
      .catch((e) => setError(e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  // products currently shown (already filtered client-side by search)
  const visibleProducts = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()
    if (!term) return allProducts
    return allProducts.filter((p) => (p.title || '').toLowerCase().includes(term))
  }, [allProducts, debouncedSearch])

  const totalPages = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()
    if (term) return 1 // searching client-side against current page
    if (total === 0) return 1
    return Math.ceil(total / PAGE_SIZE)
  }, [total, debouncedSearch])

  const goToPage = useCallback(
    (nextPage) => {
      if (nextPage < 1 || nextPage > totalPages) return
      fetchPage(nextPage)
    },
    [fetchPage, totalPages]
  )

  const nextPage = useCallback(() => {
    goToPage(page + 1)
  }, [goToPage, page])

  const prevPage = useCallback(() => {
    goToPage(page - 1)
  }, [goToPage, page])

  // Add a newly created product to the top of the current list WITHOUT
  // re-fetching the whole list.
  const addProduct = useCallback((newProduct) => {
    setAllProducts((prev) => [newProduct, ...prev])
    setTotal((t) => t + 1)
  }, [])

  const removeProduct = useCallback((id) => {
    setAllProducts((prev) => prev.filter((p) => p.id !== id))
    setTotal((t) => Math.max(0, t - 1))
  }, [])

  return {
    products: visibleProducts,
    loading,
    error,
    page,
    totalPages,
    searchTerm,
    setSearchTerm,
    goToPage,
    nextPage,
    prevPage,
    addProduct,
    removeProduct,
  }
}
