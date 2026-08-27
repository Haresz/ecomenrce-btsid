// ProductForm.jsx
// Form for the "Add Product" page. Delegates field state + validation + image
// upload to the useProductForm hook and renders inline validation errors plus
// live image previews. Uploading (isUploading) is shown separately from the
// final submit (submitting).
import { useEffect, useRef } from 'react'
import useProductForm from '../../hooks/useProductForm'
import Button from '../common/Button'
import Input from '../common/Input'

// Client-side safety guess: the API docs don't state a file-size limit, so we
// warn clearly on large files instead of crashing.
const MAX_FILE_SIZE_MB = 5

export default function ProductForm({ onSuccess, onError }) {
  const {
    form,
    errors,
    categories,
    submitting,
    isUploading,
    imageFiles,
    setImageFiles,
    setField,
    handleSubmit,
  } = useProductForm({
    onSuccess,
    onError,
  })

  const fileInputRef = useRef(null)
  const previewUrlsRef = useRef([])

  // Revoke object URLs on unmount to avoid memory leaks.
  useEffect(() => {
    const urls = previewUrlsRef.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])

    // Reject files over the safety limit with a clear message.
    const oversized = files.find((f) => f.size > MAX_FILE_SIZE_MB * 1024 * 1024)
    if (oversized) {
      onError(
        { status: 413 },
        `File "${oversized.name}" is larger than ${MAX_FILE_SIZE_MB}MB and may be rejected by the API. Try a smaller image.`
      )
      e.target.value = ''
      return
    }

    // Revoke previous previews before replacing.
    previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u))

    previewUrlsRef.current = files.map((f) => URL.createObjectURL(f))
    setImageFiles(files)
  }

  const handleRemoveImage = () => {
    previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u))
    previewUrlsRef.current = []
    setImageFiles([])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleFileButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Input
        label="Title"
        name="title"
        required
        placeholder="e.g. Nike Air Max"
        value={form.title}
        onChange={(e) => setField('title', e.target.value)}
        error={errors.title}
        hint="Required, max 150 characters"
      />

      <Input
        label="Price"
        name="price"
        type="number"
        min="0"
        step="0.01"
        placeholder="0.00"
        value={form.price}
        onChange={(e) => setField('price', e.target.value)}
        onKeyDown={(e) => {
          // Block characters that are valid in a number input but not valid
          // for a price: minus, plus and exponent.
          if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault()
        }}
        required
        error={errors.price}
        hint="Required, must be a number greater than 0"
      />

      <div className="space-y-1">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows="3"
          placeholder="Optional product description"
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
        />
        <p className="text-xs text-gray-500">Optional</p>
      </div>

      <div className="space-y-1">
        <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
          Category <span className="text-red-500">*</span>
        </label>
        <select
          id="categoryId"
          name="categoryId"
          value={form.categoryId}
          onChange={(e) => setField('categoryId', e.target.value)}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 ${
            errors.categoryId
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
          }`}
        >
          <option value="">Select a category...</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && <p className="text-xs text-red-600">{errors.categoryId}</p>}
      </div>

      {/* Image upload (replaces the old manual URL input) */}
      <div className="space-y-2">
        <span className="block text-sm font-medium text-gray-700">Images</span>

        <input
          ref={fileInputRef}
          id="images"
          name="images"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="sr-only"
        />

        <button
          type="button"
          onClick={handleFileButtonClick}
          disabled={isUploading || submitting}
          className="w-full rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 text-sm text-gray-500 transition hover:border-brand-500 hover:text-brand-600 disabled:opacity-60"
        >
          {isUploading ? 'Uploading images...' : 'Click to choose image(s)'}
        </button>
        <p className="text-xs text-gray-500">
          Optional. Supports multiple images. If empty, a default placeholder is used.
        </p>

        {imageFiles.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {imageFiles.map((file, idx) => (
              <div
                key={file.name + idx}
                className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200"
              >
                <img
                  src={previewUrlsRef.current[idx]}
                  alt={file.name}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            {imageFiles.length > 1 && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="self-start rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
              >
                Remove all
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" loading={submitting || isUploading}>
          {isUploading ? 'Uploading...' : submitting ? 'Saving...' : 'Add Product'}
        </Button>
      </div>
    </form>
  )
}
