import { api } from './api';

export const getProductImages = (productId: string) =>
  api.get(`/images/product/${productId}`);

export const deleteImage = (imageId: string) =>
  api.delete(`/images/${imageId}`);
