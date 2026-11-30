import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
    timeout: 15000,
    withCredentials: true,
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(config => {
    const token = sessionStorage.getItem('rencala_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    response => response,
    error => {
        const requestUrl = error.config?.url || '';
        const isPublicAuthRequest = /\/auth\/(google|google\/callback|exchange|login|register|verify-notification-email)$/.test(requestUrl);

        if (error.response?.status === 401 && !isPublicAuthRequest) {
            sessionStorage.removeItem('rencala_access_token');
            window.dispatchEvent(new Event('rencala:unauthorized'));
        }

        return Promise.reject(error);
    },
);

export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
    return error.response?.data?.error?.message
        || error.response?.data?.message
        || error.message
        || fallback;
}

export default api;
