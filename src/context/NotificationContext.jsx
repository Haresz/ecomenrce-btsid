// NotificationContext.jsx
// Global toast system so any component can trigger a success/error toast
// without building its own. Usage: const notify = useNotify();
//   notify.success('Saved!') / notify.error('Something went wrong') / notify.info(...)
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const NotificationContext = createContext(null)

let toastIdCounter = 0

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastIdCounter
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration) {
      setTimeout(() => removeToast(id), duration)
    }
    return id
  }, [removeToast])

  const notify = useMemo(
    () => ({
      success: (msg) => pushToast(msg, 'success'),
      error: (msg) => pushToast(msg, 'error'),
      info: (msg) => pushToast(msg, 'info'),
    }),
    [pushToast]
  )

  const value = useMemo(() => ({ notify, removeToast, toasts }), [notify, removeToast, toasts])

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotify() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotify must be used within a NotificationProvider')
  return ctx.notify
}

// Hook to read the whole toast state + dismisser (used by the toast host).
export function useToasts() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useToasts must be used within a NotificationProvider')
  return { toasts: ctx.toasts, removeToast: ctx.removeToast }
}

export default NotificationContext
