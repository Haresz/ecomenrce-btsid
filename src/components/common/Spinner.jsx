// Spinner.jsx
// Simple loading spinner, used for full/partial loading states.
export default function Spinner({ size = 'md', label = 'Loading...', className = '' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-10 text-gray-500 ${className}`} role="status">
      <span
        className={`inline-block animate-spin rounded-full border-brand-500 border-t-transparent ${sizes[size]}`}
        aria-hidden="true"
      />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )
}
