// useProductForm.js
// Custom hook managing the "Add Product" form: field state, validation,
// and submit. Kept separate from useProducts so each concern lives in its
// own hook.
import { useCallback, useEffect, useState } from 'react'
import { createProduct, getCategories } from '../api/productService'

const DEFAULT_IMAGE = 'https://placehold.co/600x400'

// Fallback categories used only if GET /categories is unreachable.
const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Clothes' },
  { id: 2, name: 'Electronics' },
  { id: 3, name: 'Furniture' },
  { id: 4, name: 'Shoes' },
]

const initialForm = {
  title: '',
  price: '',
  description: '',
  categoryId: '',
  images: '',
}

export default function useProductForm({ onSuccess, onError } = {}) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)

  // Load categories for the dropdown when the form mounts.
  useEffect(() => {
    getCategories()
      .then(({ data }) => {
        if (Array.isArray(data) && data.length) setCategories(data)
      })
      .catch(() => {
        // keep fallback categories
      })
  }, [])

  const setField = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }, [])

  const reset = useCallback(() => {
    setForm(initialForm)
    setErrors({})
  }, [])

  const validate = useCallback(() => {
    const nextErrors = {}

    // title: required, maxLength 150
    if (!form.title.trim()) nextErrors.title = 'Title is required'
    else if (form.title.trim().length > 150) nextErrors.title = 'Title must be 150 characters or less'

    // price: required, must be a number greater than 0
    const priceNum = Number(form.price)
    if (form.price === '' || form.price === null) nextErrors.price = 'Price is required'
    else if (Number.isNaN(priceNum) || priceNum <= 0) nextErrors.price = 'Price must be a number greater than 0'

    // description: optional

    // categoryId: required
    if (!form.categoryId) nextErrors.categoryId = 'Category is required'

    // images: optional

    return nextErrors
  }, [form])

  const handleSubmit = useCallback(
    async (e) => {
      if (e) e.preventDefault()
      const nextErrors = validate()
      if (Object.keys(nextErrors).length) {
        setErrors(nextErrors)
        return false
      }

      setSubmitting(true)
      try {
        const payload = {
          title: form.title.trim(),
          price: Number(form.price),
          description: form.description.trim() || undefined,
          categoryId: Number(form.categoryId),
          images: form.images.trim() ? form.images.split(',').map((i) => i.trim()).filter(Boolean) : [DEFAULT_IMAGE],
        }
        const { data } = await createProduct(payload)
        if (onSuccess) onSuccess(data)
        return data
      } catch (err) {
        if (onError) onError(err)
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [form, validate, onSuccess, onError]
  )

  return {
    form,
    errors,
    submitting,
    categories,
    setField,
    handleSubmit,
    reset,
  }
}
