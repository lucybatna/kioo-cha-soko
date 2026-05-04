import API from './api';

export const getProducts = () => API.get('/products');
export const getMyProducts = () => API.get('/products/my');
export const createProduct = (formData) => API.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteProduct = (id) => API.delete(`/products/${id}`);