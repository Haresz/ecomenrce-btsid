// Input.jsx
// Reusable labeled input with inline error message support.
export default function Input({
  label,
  name,
  error,
  hint,
  type = 'text',
  required = false,
  className = '',
  id,
  ...props
}) {
  const inputId = id || name
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
        } ${className}`}
        aria-invalid={!!error}
        {...props}
      />
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
