import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Important for session cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 403 && error.response?.data?.error?.includes('blocked')) {
            // User is blocked, redirect to login
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register/', data),
    login: (data) => api.post('/auth/login/', data),
    logout: () => api.post('/auth/logout/'),
    getProfile: () => api.get('/profile/'),
    updateProfile: (data) => api.put('/profile/', data),
};

// Theme API
export const themeAPI = {
    getTheme: () => api.get('/theme/'),
    updateTheme: (data) => api.put('/theme/', data),
};

// Expense API
export const expenseAPI = {
    list: () => api.get('/expenses/'),
    create: (data) => api.post('/expenses/', data),
    get: (id) => api.get(`/expenses/${id}/`),
    update: (id, data) => api.put(`/expenses/${id}/`, data),
    delete: (id) => api.delete(`/expenses/${id}/`),
};

// Weekly Budget API
export const budgetAPI = {
    list: () => api.get('/weekly-budgets/'),
    create: (data) => api.post('/weekly-budgets/', data),
    get: (id) => api.get(`/weekly-budgets/${id}/`),
    update: (id, data) => api.put(`/weekly-budgets/${id}/`, data),
    delete: (id) => api.delete(`/weekly-budgets/${id}/`),
    calculate: (id) => api.post(`/weekly-budgets/${id}/calculate/`),
    generatePDF: (id) => api.post(`/weekly-budgets/${id}/generate_pdf/`, {}, { responseType: 'blob' }),
};

// Suggestion API
export const suggestionAPI = {
    list: () => api.get('/suggestions/'),
    create: (data) => api.post('/suggestions/', data),
    get: (id) => api.get(`/suggestions/${id}/`),
    update: (id, data) => api.put(`/suggestions/${id}/`, data),
    delete: (id) => api.delete(`/suggestions/${id}/`),
};

// Notification API
export const notificationAPI = {
    list: () => api.get('/notifications/'),
    get: (id) => api.get(`/notifications/${id}/`),
    markRead: (id) => api.post(`/notifications/${id}/mark_read/`),
};

// Site Settings API
export const siteSettingsAPI = {
    get: () => api.get('/site-settings/'),
};

// Admin API
export const adminAPI = {
    getSiteSettings: () => api.get('/admin/site-settings/'),
    updateSiteSettings: (data) => api.put('/admin/site-settings/', data),
    getDashboard: () => api.get('/admin/dashboard/'),
    getUserList: () => api.get('/admin/users/'),
    blockUser: (userId) => api.post(`/admin/users/${userId}/block/`),
    unblockUser: (userId) => api.post(`/admin/users/${userId}/unblock/`),
    sendProgressAd: () => api.post('/admin/send-progress-ad/'),
};

export default api;

