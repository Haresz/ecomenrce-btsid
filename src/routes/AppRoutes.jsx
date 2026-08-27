// AppRoutes.jsx
// Central route definition. Protected routes are wrapped with ProtectedRoute.
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from '../pages/LoginPage'
import ProductsPage from '../pages/ProductsPage'
import AddProductPage from '../pages/AddProductPage'
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductsPage />} />

      {/* /add-product is protected: redirects to /login when not authenticated */}
      <Route
        path="/add-product"
        element={
          <ProtectedRoute>
            <AddProductPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  )
}
