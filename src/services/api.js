import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth APIs
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);

// Wallet APIs
export const getWallet = () => api.get('/wallet');
export const topUp = (amount) => api.post(`/wallet/topup?amount=${amount}`);

// Transaction APIs
export const transfer = (data) => api.post('/transactions/transfer', data);
export const getHistory = () => api.get('/transactions/history');