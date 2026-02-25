import api from './api';
import { AuthResponse } from '../types';

export const authService = {
    async login(credentials: any): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    async register(data: any): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register', data);
        return response.data;
    },

    async getCurrentUser(): Promise<AuthResponse['user']> {
        const response = await api.get<{ data: AuthResponse['user'] }>('/auth/me');
        return response.data.data;
    },

    async logout(): Promise<void> {
        // Optional: Call logout endpoint if exists, otherwise just client-side cleanup
        // await api.post('/auth/logout');
    }
};
