// ProductFilters.jsx
// Toolbar above the product grid: title search, category dropdown, price range
// (min/max), plus active-filter chips and a "Clear all" action. All filters are
// SERVER-SIDE (sent as query params) via the useProducts hook.
//
// Price-range UX (UI-level only; query params unchanged):
//   - "Price Max" can be filled freely at any time.
//   - "Price Min" is disabled until Max has a value, so users are forced to
//     enter Max first. When Max is cleared, Min is reset too.
//   - Neither field blocks keystrokes based on the other's value (root-cause
//     fix): the min<=max rule is shown as a non-blocking inline hint instead of
//     swallowing input, so fields never appear un-fillable.
import { useEffect, useState } from 'react'
import { getCategories } from '../../api/productService'

const NUMERIC_BLOCK_KEYS = ['-', '+', 'e', 'E']

export default function ProductFilters({
  filters,
  activeFilters,
  activeFilterCount,
  setTitle,
  setCategory,
  setPriceMin,
  setPriceMax,
  clearFilters,
}) {
  const [categories, setCategories] = useState([])
  const [priceError, setPriceError] = useState('')

  // Load categories once for the dropdown.
  useEffect(() => {
    getCategories()
      .then(({ data }) => {
        if (Array.isArray(data) && data.length) setCategories(data)
      })
      .catch(() => {
        setCategories([])
      })
  }, [])

  const minDisabled = !filters.priceMax || filters.priceMax.trim() === ''

  // Root-cause fix: always allow typing. Only report the range conflict as a
  // non-blocking hint, never reject the keystroke.
  const handlePriceMin = (value) => {
    setPriceMin(value)
    setPriceError('')
  }

  const handlePriceMax = (value) => {
    setPriceMax(value)
    setPriceError('')
    // If Max is emptied, reset Min too so the filter state stays consistent and
    // Min returns to its disabled state (no dangling Min without a Max).
    if (!value || value.trim() === '') {
      setPriceMin('')
    }
  }

  // Branching validation (min <= max) shown as an inline hint only.
  const checkPriceRange = () => {
    const min = filters.priceMin
    const max = filters.priceMax
    if (min !== '' && max !== '' && Number(min) > Number(max)) {
      setPriceError('Min price cannot be greater than max price')
    } else {
      setPriceError('')
    }
  }

  const onBlur = () => checkPriceRange()

  const blockedKey = (e) => {
    if (NUMERIC_BLOCK_KEYS.includes(e.key)) e.preventDefault()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        {/* Search - takes the most space */}
        <div className="flex min-w-[220px] flex-1 flex-col gap-1">
          <label htmlFor="filter-title" className="text-sm font-medium text-gray-700">
            Search
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
            </span>
            <input
              id="filter-title"
              type="search"
              value={filters.title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Search products by title..."
              className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
          </div>
        </div>

        {/* Category - fixed width, not flex-1 */}
        <div className="flex w-40 flex-shrink-0 flex-col gap-1">
          <label htmlFor="filter-category" className="text-sm font-medium text-gray-700">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.categoryId}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Min - disabled until Max has a value */}
        <div className="flex w-28 flex-shrink-0 flex-col gap-1">
          <label htmlFor="price-min" className="text-sm font-medium text-gray-700">
            Price Min
          </label>
          <input
            id="price-min"
            name="price_min"
            type="number"
            min="0"
            placeholder="Min"
            value={filters.priceMin}
            onChange={(e) => handlePriceMin(e.target.value)}
            onKeyDown={blockedKey}
            onBlur={onBlur}
            disabled={minDisabled}
            className={`h-10 w-full rounded-lg border border-gray-300 px-3 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50 ${minDisabled ? 'cursor-not-allowed bg-gray-100 opacity-50' : ''
              }`}
          />
          {/* {!filters.priceMax && (
            <span className="mt-1 text-xs text-gray-400">Isi Price Max terlebih dahulu</span>
          )} */}
        </div>

        <span className="self-center pb-2 text-gray-400">–</span>

        {/* Price Max */}
        <div className="flex w-28 flex-shrink-0 flex-col gap-1">
          <label htmlFor="price-max" className="text-sm font-medium text-gray-700">
            Price Max
          </label>
          <input
            id="price-max"
            name="price_max"
            type="number"
            min="0"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handlePriceMax(e.target.value)}
            onKeyDown={blockedKey}
            onBlur={onBlur}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </div>
      </div>

      {priceError && <p className="text-xs text-red-600">{priceError}</p>}

      {/* Active filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">Active filters:</span>
          {activeFilters.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
            >
              {chip.label}
              <button
                type="button"
                aria-label={`Remove ${chip.key} filter`}
                onClick={() => {
                  if (chip.key === 'title') setTitle('')
                  else if (chip.key === 'categoryId') setCategory('')
                  else if (chip.key === 'price') {
                    setPriceMin('')
                    setPriceMax('')
                  }
                }}
                className="text-brand-500 hover:text-brand-700"
              >
                ×
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-red-600 hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}
