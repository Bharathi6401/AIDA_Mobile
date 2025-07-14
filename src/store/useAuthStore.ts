import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../lib/apiClient';

const zustandAsyncStorage = {
    getItem: async (name: string) => {
        try {
            const value = await AsyncStorage.getItem(name);
            return value ? JSON.parse(value) : null;
        } catch (e) {
            console.warn(`[storage] Error parsing data for ${name}`, e);
            return null;
        }
    },
    setItem: async (name: string, value: any) => {
        await AsyncStorage.setItem(name, JSON.stringify(value));
    },
    removeItem: async (name: string) => {
        await AsyncStorage.removeItem(name);
    },
};

interface AuthState {
    token: string | null;
    refreshToken: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    setTokens: (token: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            refreshToken: null,
            isLoading: false,
            login: async (email, password) => {
                set({ isLoading: true });
                try {
                    const res = await apiClient.post('/users/auth/login_user', {
                        email_or_id: email,
                        password,
                    });
                    const { accessToken, refreshToken } = res.data;
                    set({ token: accessToken, refreshToken });
                } catch (err) {
                    throw err;
                } finally {
                    set({ isLoading: false });
                }
            },
            logout: () => set({ token: null, refreshToken: null }),
            setTokens: (token, refreshToken) => set({ token, refreshToken }),
        }),
        {
            name: 'auth-storage',
            storage: zustandAsyncStorage,
        }
    )
);
