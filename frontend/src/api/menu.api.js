import api from './axios';

export const getMenu = () => api.get('/menu');
export const addMenuItem = (item) => api.post('/menu', item);
