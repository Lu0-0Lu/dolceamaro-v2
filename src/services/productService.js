import { apiClient } from '@/services/apiClient';

const ENDPOINT = '/products';

export const getAllProducts = async (signal) => {
    const response = await apiClient.get(ENDPOINT, { signal });
    return response.data;
};

export const getProductById = async (id, signal) => {
    const response = await apiClient.get(`${ENDPOINT}/${id}`, { signal });
    return response.data;
};

export const createProduct = async (productData) => {
    const response = await apiClient.post(ENDPOINT, productData);
    return response.data;
};

export const updateProduct = async (id, productData) => {
    const response = await apiClient.put(`${ENDPOINT}/${id}`, productData);
    return response.data;
};

export const deleteProduct = async (id) => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
    return id;
};