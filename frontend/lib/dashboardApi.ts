import { api } from './api';

export const getTotalUsers = () => api.get('/auth/users/count');
export const getTotalProducts = () => api.get('/catalog/products');
export const getTotalOrders = () => api.get('/orders');
export const getRevenue = () => api.get('/payments/stats');
