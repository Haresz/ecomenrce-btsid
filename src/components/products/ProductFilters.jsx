// ProductFilters.jsx
// Toolbar above the product grid: title search, category dropdown, price range
// (min/max), plus active-filter chips and a "Clear all" action. All filters are
// SERVER-SIDE (sent as query params) via the useProducts hook.
import { useEffect, useState } from 'react'
import { getCategories } from '../../api/productService'
import Input from '../common/Input'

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

  const handlePriceMin = (value) => {
    setPriceError('')
    if (value === '' || filters.priceMax === '' || Number(value) <= Number(filters.priceMax)) {
      setPriceMin(value)
    } else {
      setPriceError('Min price cannot be greater than max price')
    }
  }

  const handlePriceMax = (value) => {
    setPriceError('')
    if (value === '' || filters.priceMin === '' || Number(value) >= Number(filters.priceMin)) {
      setPriceMax(value)
    } else {
      setPriceError('Max price cannot be less than min price')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        {/* Title search */}
        <div className="relative flex-1">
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
            type="search"
            value={filters.title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Search products by title..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </div>

        {/* Category */}
        <select
          value={filters.categoryId}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Price range */}
        <div className="flex items-end gap-2">
          <Input
            label="Min"
            name="price_min"
            type="number"
            min="0"
            placeholder="Min"
            value={filters.priceMin}
            onChange={(e) => handlePriceMin(e.target.value)}
            onKeyDown={(e) => {
              if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault()
            }}
            className="w-24"
          />
          <span className="pb-2 text-gray-400">—</span>
          <Input
            label="Max"
            name="price_max"
            type="number"
            min="0"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handlePriceMax(e.target.value)}
            onKeyDown={(e) => {
              if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault()
            }}
            className="w-24"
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
