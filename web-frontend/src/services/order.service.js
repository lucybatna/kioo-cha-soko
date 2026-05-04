import API from './api';

export const createOrder = (orderData) => API.post('/orders', orderData);
export const getMyOrders = () => API.get('/orders/my');
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });