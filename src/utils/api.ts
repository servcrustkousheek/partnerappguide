// src/api/api.ts
import axios, { AxiosInstance } from 'axios';

export const createAxiosInstance = (
    baseURL: string,
    token?: string,
    parameter1?: string
): AxiosInstance => {
    const instance = axios.create({
        baseURL,
        timeout: 10000,
    });

    instance.interceptors.request.use(
        (config) => {
            if (token) {
                config.headers?.set('Authorization', `Bearer ${token}`);
            }

            if (parameter1) {
                config.headers?.set('param1', parameter1);
            }

            return config;
        },
        (error) => Promise.reject(error)
    );

    return instance;
};
