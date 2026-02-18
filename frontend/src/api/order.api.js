import api from './axios';

export const createOrder = (payload) => api.post('/orders', payload);
export const getOrders = () => api.get('/orders');
