// Notification.jsx
// The visible toast list. The reusable toast-trigger hook `useNotify()` lives
// in context/NotificationContext.jsx; this component simply renders the
// active toasts controlled by the provider.
const STYLES = {
  success: {
    wrapper: 'border-green-200 bg-green-50 text-green-800',
    icon: 'text-green-500',
  },
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-800',
    icon: 'text-red-500',
  },
  info: {
    wrapper: 'border-blue-200 bg-blue-50 text-blue-800',
    icon: 'text-blue-500',
  },
}

const ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
}

export default function Notification({ toasts = [], onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-80 flex-col gap-2">
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.info
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${style.wrapper}`}
          >
            <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full font-bold ${style.icon}`}>
              {ICONS[toast.type]}
            </span>
            <p className="flex-1 text-sm">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-sm opacity-60 hover:opacity-100"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
