// Modal.jsx
// Simple accessible modal wrapper.
import { useEffect } from 'react'
import Button from './Button'

export default function Modal({ open, title, onClose, children, footer, className = '' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl ${className}`}
      >
        {title && <h2 className="mb-4 text-lg font-semibold text-gray-900">{title}</h2>}
        <div className="text-sm text-gray-700">{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  )
}
