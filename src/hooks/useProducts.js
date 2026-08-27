// useProducts.js
// Custom hook managing product list state with SERVER-SIDE filtering:
//   - filters: { title, categoryId, priceMin, priceMax }
//   - re-fetches GET /products whenever a filter or the page (offset) changes
//   - pagination via offset/limit that preserves active filters
//   - addProduct prepends to state WITHOUT a full re-fetch
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getProducts } from '../api/productService'
import useDebounce from './useDebounce'

const PAGE_SIZE = 10

const DEFAULT_FILTERS = {
  title: '',
  categoryId: '',
  priceMin: '',
  priceMax: '',
}

// Build the query param object for getProducts, skipping empty/undefined keys.
function buildParams(filters, offset) {
  return {
    title: filters.title.trim() || undefined,
    categoryId: filters.categoryId || undefined,
    price_min: filters.priceMin || undefined,
    price_max: filters.priceMax || undefined,
    offset,
    limit: PAGE_SIZE,
  }
}

export default function useProducts() {
  const [allProducts, setAllProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Filter state. Title is debounced (server hit only after typing pauses);
  // category/price apply immediately on change.
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const debouncedTitle = useDebounce(filters.title, 400)
  const [debouncedFilters, setDebouncedFilters] = useState(DEFAULT_FILTERS)

  // Keep a debounced copy of the full filter set (title included) used by the
  // fetching effect, so changing the title triggers a server re-fetch while
  // category/price changes propagate immediately.
  useEffect(() => {
    setDebouncedFilters((prev) => ({
      ...prev,
      title: debouncedTitle,
      categoryId: filters.categoryId,
      priceMin: filters.priceMin,
      priceMax: filters.priceMax,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedTitle, filters.categoryId, filters.priceMin, filters.priceMax])

  const setTitle = useCallback((value) => {
    setFilters((prev) => ({ ...prev, title: value }))
  }, [])

  const setCategory = useCallback((value) => {
    setFilters((prev) => ({ ...prev, categoryId: value }))
  }, [])

  const setPriceMin = useCallback((value) => {
    setFilters((prev) => ({ ...prev, priceMin: value }))
  }, [])

  const setPriceMax = useCallback((value) => {
    setFilters((prev) => ({ ...prev, priceMax: value }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  // Fetch a specific page (1-based) honoring the current debounced filters.
  const fetchPage = useCallback(
    async (pageNumber) => {
      const offset = (pageNumber - 1) * PAGE_SIZE
      setLoading(true)
      setError(null)
      try {
        const { data } = await getProducts(buildParams(debouncedFilters, offset))
        setAllProducts(data)
        setTotal(data.length === PAGE_SIZE ? offset + PAGE_SIZE + 1 : offset + data.length)
        setPage(pageNumber)
      } catch (e) {
        setError(e)
      } finally {
        setLoading(false)
      }
    },
    [debouncedFilters]
  )

  // Re-fetch from page 1 whenever the (debounced) filters change.
  useEffect(() => {
    fetchPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedFilters.title,
    debouncedFilters.categoryId,
    debouncedFilters.priceMin,
    debouncedFilters.priceMax,
  ])

  const totalPages = useMemo(() => {
    if (total === 0) return 1
    return Math.ceil(total / PAGE_SIZE)
  }, [total])

  const goToPage = useCallback(
    (pageNumber) => {
      const clamped = Math.min(Math.max(pageNumber, 1), totalPages)
      if (clamped === page) return
      fetchPage(clamped)
    },
    [fetchPage, totalPages, page]
  )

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

  // Count of active filters (for UI badges/"clear all").
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.title.trim()) count += 1
    if (filters.categoryId) count += 1
    if (filters.priceMin) count += 1
    if (filters.priceMax) count += 1
    return count
  }, [filters])

  // List of active filters as { key, label } for rendering chips.
  const activeFilters = useMemo(() => {
    const chips = []
    if (filters.title.trim()) chips.push({ key: 'title', label: `Title: "${filters.title.trim()}"` })
    if (filters.categoryId) chips.push({ key: 'categoryId', label: `Category: ${filters.categoryId}` })
    if (filters.priceMin !== '' || filters.priceMax !== '') {
      chips.push({
        key: 'price',
        label: `Price: ${filters.priceMin || '0'} - ${filters.priceMax || '∞'}`,
      })
    }
    return chips
  }, [filters])

  return {
    products: allProducts,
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
    removeProduct,
  }
}
