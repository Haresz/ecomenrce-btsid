// App.jsx
// Root component: wires providers (Auth + Notification), the toast host, and
// the router together.
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthContext'
import { NotificationProvider, useToasts } from './context/NotificationContext'
import Notification from './components/common/Notification'
import AppRoutes from './routes/AppRoutes'

// Toast host: renders active toasts from the NotificationProvider.
function NotificationHost() {
  const { toasts, removeToast } = useToasts()
  return <Notification toasts={toasts} onDismiss={removeToast} />
}

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
        <NotificationHost />
      </NotificationProvider>
    </BrowserRouter>
  )
}
