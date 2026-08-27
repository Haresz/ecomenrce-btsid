// productService.js
// Every call to the /products endpoints of the Platzi Fake Store API.
import axiosClient from './axiosClient'

// GET /products
// Server-side filtering + pagination via query params. Any of the following
// can be combined: title, price, price_min, price_max, categoryId, limit,
// offset. Keys that are undefined/null/empty are skipped so we never send
// e.g. price_min=undefined to the URL.
export function getProducts(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      return value !== undefined && value !== null && value !== ''
    })
  )
  return axiosClient.get('/products', { params: clean })
}

// GET /products/:id
export function getProductById(id) {
  return axiosClient.get(`/products/${id}`)
}

// GET /products/slug/:slug
export function getProductBySlug(slug) {
  return axiosClient.get(`/products/slug/${slug}`)
}

// GET /products/:id/related
export function getRelatedProducts(id) {
  return axiosClient.get(`/products/${id}/related`)
}

// POST /products  -> create a new product
export function createProduct(payload) {
  // payload: { title, price, description, categoryId, images: string[] }
  return axiosClient.post('/products', payload)
}

// PUT /products/:id
export function updateProduct(id, payload) {
  return axiosClient.put(`/products/${id}`, payload)
}

// DELETE /products/:id
export function deleteProduct(id) {
  return axiosClient.delete(`/products/${id}`)
}

// GET /categories
export function getCategories() {
  return axiosClient.get('/categories')
}
