// ProductForm.jsx
// Form for the "Add Product" page. Delegates field state + validation to the
// useProductForm hook and renders inline validation errors.
import useProductForm from '../../hooks/useProductForm'
import Button from '../common/Button'
import Input from '../common/Input'

export default function ProductForm({ onSuccess, onError }) {
  const { form, errors, categories, submitting, setField, handleSubmit } = useProductForm({
    onSuccess,
    onError,
  })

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

      <Input
        label="Images"
        name="images"
        placeholder="Comma-separated image URLs (optional)"
        value={form.images}
        onChange={(e) => setField('images', e.target.value)}
        error={errors.images}
        hint='Optional. If empty, a default placeholder is used, e.g. ["https://placehold.co/600x400"]'
      />

      <div className="flex justify-end gap-3">
        <Button type="submit" loading={submitting}>
          {submitting ? 'Saving...' : 'Add Product'}
        </Button>
      </div>
    </form>
  )
}
