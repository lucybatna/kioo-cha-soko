import API from './api';

export const getProducts = () => API.get('/products');
export const getProductsByRegion = (region) => API.get(`/products/region/${region}`);
export const getProduct = (id) => API.get(`/products/${id}`);
export const getMyProducts = () => API.get('/products/my/products');
export const createProduct = (formData) => API.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);