import axios from 'axios';
import { refreshAccessToken } from './authUtils';

const apiClient = axios.create({
  baseURL: 'http://192.168.0.31:8000/api/',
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
