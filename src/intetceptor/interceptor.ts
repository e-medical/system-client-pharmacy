
import api from './axios.ts';
import Cookies from 'js-cookie';
// (Optional) import { toast } from 'react-toastify';

export const setupInterceptors = () => {

    const authURL = import.meta.env.VITE_AUTH_URL;

    // Request interceptor
    api.interceptors.request.use(
        (config) => {
            const token = Cookies.get('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    // Response interceptor
    api.interceptors.response.use(
        (response) => response,
        (error) => {
            const status = error.response?.status;
            switch (status) {
                case 401:
                    Cookies.remove('authToken');
                    Cookies.set('currentApp', 'PHARMACY');
                    window.location.href = authURL;
                    console.error('Unauthorized. Redirecting to login...');
                    break;
                case 403:
                    Cookies.remove('authToken');
                    Cookies.set('currentApp', 'PHARMACY');
                    window.location.href = authURL;
                    console.error('Forbidden access.');
                    break;
                case 500:
                    console.error('Server error.');
                    break;
                default:
                    console.error('API error occurred');
            }

            return Promise.reject(error);
        }
    );
};
