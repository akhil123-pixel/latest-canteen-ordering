import axios from 'axios';

const baseURL = (import.meta && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL });

export default api;
