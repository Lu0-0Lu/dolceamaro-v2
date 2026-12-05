import axios from 'axios';

export const apiClient = axios.create({
    baseURL: '/api',
    timeout: 8000,
    header: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        const message = 
        error.response?.data?.message ||
        error.message ||
        'Unable to reach the Dolceamaro menu server.';

        return Promise.reject(new Error(message));
    }
);