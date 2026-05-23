import api from './api'

// ─── Auth ────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: (token) => api.post('/auth/refresh-token', { refreshToken: token }),
  changePassword: (data) => api.post('/auth/change-password', data),
}

// ─── Products ────────────────────────────────────────
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  search: (params) => api.get('/products/search', { params }),
  getFeatured: () => api.get('/products/featured'),
  getBestSellers: (limit = 8) => api.get('/products/best-sellers', { params: { limit } }),
  getNewArrivals: (limit = 8) => api.get('/products/new-arrivals', { params: { limit } }),
  getBrands: () => api.get('/products/brands'),
  getByCategory: (id, params) => api.get(`/categories/${id}/products`, { params }),

  // Admin
  create: (data) => api.post('/admin/products', data),
  update: (id, data) => api.put(`/admin/products/${id}`, data),
  delete: (id) => api.delete(`/admin/products/${id}`),
  uploadImage: (id, file, primary = false) => {
    const form = new FormData()
    form.append('file', file)
    form.append('primary', primary)
    return api.post(`/admin/products/${id}/images`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updateStock: (id, data) => api.patch(`/admin/products/${id}/stock`, data),
}

// ─── Categories ──────────────────────────────────────
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

// ─── Cart ────────────────────────────────────────────
export const cartAPI = {
  get: () => api.get('/cart'),
  addItem: (data) => api.post('/cart/items', data),
  updateItem: (itemId, quantity) => api.put(`/cart/items/${itemId}`, null, { params: { quantity } }),
  removeItem: (itemId) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart'),
}

// ─── Wishlist ─────────────────────────────────────────
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (productId) => api.post(`/wishlist/${productId}`),
  remove: (productId) => api.delete(`/wishlist/${productId}`),
}

// ─── Orders ──────────────────────────────────────────
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getAll: (params) => api.get('/orders', { params }),
  getByNumber: (num) => api.get(`/orders/${num}`),

  // Admin
  getAllAdmin: (params) => api.get('/admin/orders', { params }),
  updateStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, null, { params: { status } }),
}

// ─── Reviews ─────────────────────────────────────────
export const reviewAPI = {
  getForProduct: (productId, params) => api.get(`/products/${productId}/reviews`, { params }),
  create: (productId, data) => api.post(`/products/${productId}/reviews`, data),
  update: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
}

// ─── Payments ─────────────────────────────────────────
export const paymentAPI = {
  createIntent: (orderNumber, currency = 'inr') =>
    api.post('/payments/create-intent', null, { params: { orderNumber, currency } }),
  confirm: (paymentIntentId) => api.post(`/payments/confirm/${paymentIntentId}`),
}

// ─── Coupons ──────────────────────────────────────────
export const couponAPI = {
  validate: (code) => api.get(`/coupons/validate/${code}`),
  getAll: () => api.get('/admin/coupons'),
  create: (data) => api.post('/admin/coupons', data),
  delete: (id) => api.delete(`/admin/coupons/${id}`),
}

// ─── Analytics ────────────────────────────────────────
export const analyticsAPI = {
  getDashboard: () => api.get('/admin/analytics'),
}

// ─── User ─────────────────────────────────────────────
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  getAddresses: () => api.get('/users/me/addresses'),
  addAddress: (data) => api.post('/users/me/addresses', data),
  updateAddress: (id, data) => api.put(`/users/me/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/me/addresses/${id}`),

  // Admin
  getAll: (params) => api.get('/admin/users', { params }),
}
