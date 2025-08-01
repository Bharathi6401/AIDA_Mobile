import axios from 'axios';
import { refreshAccessToken } from './authUtils';

const apiClient = axios.create({
  baseURL: 'https://dba8b65eb0e6.ngrok-free.app/api/',
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await refreshAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    config.headers.Accept = config.headers.Accept ?? 'application/json';

    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
