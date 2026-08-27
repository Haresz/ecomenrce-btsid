// productService.js
// Every call to the /products endpoints of the Platzi Fake Store API.
import axiosClient from './axiosClient'

// GET /products  (supports offset & limit for pagination)
export function getProducts({ offset = 0, limit = 10 } = {}) {
  return axiosClient.get('/products', { params: { offset, limit } })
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
