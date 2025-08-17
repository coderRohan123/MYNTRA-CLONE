import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // if you use cookies for auth
});

// Attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle token expiration and authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Redirect to login page
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const register = (data: { email: string; password: string }) =>
  api.post('/auth/register', data);

// === USER-FACING ENDPOINTS ===

// Product browsing and search
export const searchProducts = (query: string) => 
  api.get(`/catalog/search?q=${encodeURIComponent(query)}`);

export const getProductsWithFilters = (params: {
  page?: number;
  limit?: number;
  categoryId?: string;
  subcategoryId?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  minPrice?: string;
  maxPrice?: string;
  colour?: string;
  inStock?: boolean;
  onSale?: boolean;
}) => api.get('/catalog/products', { params });

export const getProductDetails = (productId: string) => 
  api.get(`/catalog/products/${productId}`);

export const getProductWithVariants = (productId: string) => 
  api.get(`/catalog/products/${productId}/with-variants`);

export const getProductImage = (productId: string) => 
  api.get(`/catalog/products/${productId}/image`);

// Cart management
export interface AddToCartPayload {
  productId: string;
  variantId?: string;
  quantity: number;
  variantSku?: string;
}
export const addToCart = (data: AddToCartPayload) => 
  api.post('/cart/add', data);

export const getCart = () => api.get('/cart');
export const getEnrichedCart = () => api.get('/cart/enriched');
export const updateCartItem = (itemId: string, data: { quantity: number }) => 
  api.put(`/cart/update/${itemId}`, data);
export const removeFromCart = (itemId: string) => 
  api.delete(`/cart/remove/${itemId}`);
export const clearCart = () => api.delete('/cart/clear');
export const getCartSummary = () => api.get('/cart/summary');
export const validateCart = () => api.post('/cart/validate');

export const getCartWithDiscountPreview = (discountCode?: string) =>
  api.get('/cart/discount-preview' + (discountCode ? `?discountCode=${encodeURIComponent(discountCode)}` : ''));

// Wishlist management
export const getWishlist = () => api.get('/wishlist');
export const addToWishlist = (data: { productId: string; variantId?: string }) => 
  api.post('/wishlist', data);
export const removeFromWishlist = (itemId: string) => 
  api.delete(`/wishlist/items/${itemId}`);

// User profile and addresses
export const getProfile = () => api.get('/profile');
export const updateProfile = (data: any) => api.put('/profile', data);
export const getAddresses = () => api.get('/profile/addresses');
export const createAddress = (data: any) => api.post('/profile/addresses', data);
export const updateAddress = (addressId: string, data: any) => 
  api.put(`/profile/addresses/${addressId}`, data);
export const deleteAddress = (addressId: string) => 
  api.delete(`/profile/addresses/${addressId}`);
export const setDefaultAddress = (addressId: string) => 
  api.post(`/profile/addresses/${addressId}/default`);

// Orders
export const getUserOrders = (params?: { page?: number; limit?: number; status?: string }) => 
  api.get('/orders', { params });
export const getOrderDetails = (orderId: string) => 
  api.get(`/orders/${orderId}/enriched`);
export const createOrder = (data: any) => api.post('/orders', data);
export const updateOrderStatus = (orderId: string, status: string) => 
  api.put(`/orders/${orderId}/status`, { status });
export const cancelOrder = (orderId: string) => 
  api.put(`/orders/${orderId}/status`, { status: 'cancelled' });
export const requestRefund = (orderId: string, reason: string) => 
  api.post(`/orders/${orderId}/refund`, { reason });

// Reviews
export const getProductReviews = (productId: string, page = 1, limit = 3) => 
  api.get(`/reviews/product/${productId}?page=${page}&limit=${limit}`);
export const getUserReviews = () => api.get('/reviews/user');
export const createReview = (data: { productId: string; rating: number; comment?: string }) => 
  api.post('/reviews', data);
export const updateReview = (reviewId: string, data: { rating?: number; comment?: string }) => 
  api.put(`/reviews/${reviewId}`, data);
export const deleteReview = (reviewId: string) => 
  api.delete(`/reviews/${reviewId}`);

// Discounts
export const getDiscounts = () => api.get('/discounts');
export const createDiscount = (data: any) => api.post('/discounts', data);
export const updateDiscount = (id: any, data: any) => api.put(`/discounts/${id}`, data);
export const deleteDiscount = (id: any) => api.delete(`/discounts/${id}`);
export const getDiscountStats = (id: any) => api.get(`/discounts/${id}/stats`);
export const getActiveDiscounts = () => api.get('/discounts/active');
export const validateDiscount = (data: any) => api.post('/discounts/validate', data);
export const applyDiscount = (id: any, data: any) => api.post(`/discounts/${id}/apply`, data);

// Notifications
export const getUserNotifications = () => api.get('/notifications');
export const markNotificationAsRead = (notificationId: string) => 
  api.put(`/notifications/${notificationId}/read`);
export const getUnreadCount = () => api.get('/notifications/unread-count');

// === ADMIN ENDPOINTS ===

// Category endpoints
export const getCategories = () => api.get('/catalog/categories');
export const getCategory = (categoryId: string) => api.get(`/catalog/categories/${categoryId}`);
export const createCategory = (data: { name: string; description?: string }) => api.post('/catalog/categories', data);
export const updateCategory = (categoryId: string, data: { name?: string; description?: string }) => api.put(`/catalog/categories/${categoryId}`, data);
export const deleteCategory = (categoryId: string) => api.delete(`/catalog/categories/${categoryId}`);

// Subcategory endpoints
export const getSubcategories = (categoryId?: string) =>
  api.get('/catalog/subcategories', { params: categoryId ? { categoryId } : {} });
export const getSubcategory = (subcategoryId: string) =>
  api.get(`/catalog/subcategories/${subcategoryId}`);
export const createSubcategory = (data: { name: string; description?: string; categoryId: string }) =>
  api.post('/catalog/subcategories', data);
export const updateSubcategory = (subcategoryId: string, data: { name?: string; description?: string; categoryId?: string }) =>
  api.put(`/catalog/subcategories/${subcategoryId}`, data);
export const deleteSubcategory = (subcategoryId: string) =>
  api.delete(`/catalog/subcategories/${subcategoryId}`);

// Attribute endpoints
export const getAttributes = () => api.get('/catalog/attributes');
export const getAttribute = (attributeId: string) => api.get(`/catalog/attributes/${attributeId}`);
export const createAttribute = (data: { name: string; description?: string }) => api.post('/catalog/attributes', data);
export const updateAttribute = (attributeId: string, data: { name?: string; description?: string }) => api.put(`/catalog/attributes/${attributeId}`, data);
export const deleteAttribute = (attributeId: string) => api.delete(`/catalog/attributes/${attributeId}`);

// Attribute Value endpoints
export const getAttributeValues = (attributeId: string) => api.get(`/catalog/attributes/${attributeId}/values`);
export const createAttributeValue = (data: { attributeId: string; value: string }) => api.post('/catalog/attribute-values', data);
export const updateAttributeValue = (attributeValueId: string, data: { value: string }) => api.put(`/catalog/attribute-values/${attributeValueId}`, data);
export const deleteAttributeValue = (attributeValueId: string) => api.delete(`/catalog/attribute-values/${attributeValueId}`);

// Product endpoints
export const getProducts = (params = {}) => api.get('/catalog/products', { params });
export const getProduct = (productId: string) => api.get(`/catalog/products/${productId}`);
export const createProduct = (data: { name: string; description?: string; categoryId: string; subcategoryId?: string; basePrice?: number; stock?: number }) => api.post('/catalog/products', data);
export const updateProduct = (productId: string, data: { name?: string; description?: string; categoryId?: string; subcategoryId?: string; basePrice?: number; stock?: number }) => api.put(`/catalog/products/${productId}`, data);
export const deleteProduct = (productId: string) => api.delete(`/catalog/products/${productId}`);

// Variant endpoints
export const getVariants = (productId: string) => api.get(`/catalog/products/${productId}/variants`);
export const getVariant = (variantId: string) => api.get(`/catalog/variants/${variantId}`);
export const createVariant = (data: { productId: string; sku?: string; price?: number; stockQuantity?: number }) =>
  api.post('/catalog/variants', data);
export const updateVariant = (variantId: string, data: { sku?: string; price?: number; stockQuantity?: number }) =>
  api.put(`/catalog/variants`, { variantId, ...data });
export const deleteVariant = (variantId: string) => api.delete(`/catalog/variants/${variantId}`);

// Image endpoints
export const uploadProductImages = (formData: FormData) =>
  api.post('/images/upload-product', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Order endpoints
export const getOrders = () => api.get('/orders');

// Payment endpoints (for order management integration)
export const getPaymentByOrderId = (orderId: string) =>
  api.get(`/payments/order/${orderId}`);

export const getPaymentById = (paymentId: string) =>
  api.get(`/payments/${paymentId}`);

export const processPayment = (
  paymentId: string,
  data: { paymentIntentId?: string; transactionId?: string; paymentDetails?: Record<string, unknown> }
) => api.post(`/payments/${paymentId}/process`, data);

export const refundPayment = (
  paymentId: string,
  data: { amount?: number; reason?: string; metadata?: Record<string, unknown> }
) => api.post(`/payments/${paymentId}/refund`, data);

export const cancelPayment = (paymentId: string) =>
  api.post(`/payments/${paymentId}/cancel`, {});

export const updatePaymentStatus = (paymentId: string, data: { status: string; reason?: string }) =>
  api.put(`/payments/${paymentId}/status`, data);

export const getPaymentMethods = () => api.get('/payments/methods');
export const getPaymentProviders = () => api.get('/payments/providers');

// Review endpoints
export const getAllReviews = () => api.get('/admin/reviews');
export const hardDeleteReview = (reviewId: string) => api.delete(`/admin/reviews/${reviewId}/hard`);

export const createProfile = (data: any) => api.post('/profile', data);

// Change password
export const changePassword = (data: { oldPassword: string; newPassword: string }) =>
  api.put('/auth/change-password', data);

export const getPurchasedProducts = () => api.get('/purchased-products');