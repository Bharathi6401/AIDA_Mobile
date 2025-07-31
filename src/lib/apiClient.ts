import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useAuthStore } from '../store/useAuthStore';

const apiClient = axios.create({
  baseURL: 'https://3dfa987a63b8.ngrok-free.app/',
});

const isTokenExpired = (token: string): boolean => {
  try {
    const decoded: any = jwtDecode(token);
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (err) {
    return true;
  }
};

apiClient.interceptors.request.use(
  async (config) => {
    const { token, refreshToken, setTokens, logout } = useAuthStore.getState();
    let accessToken = token;

    if (accessToken && isTokenExpired(accessToken)) {
      if (refreshToken) {
        try {
          const res = await axios.post('https://3dfa987a63b8.ngrok-free.app/api/users/auth/refresh_token', {
            refreshToken,
          });
          const { accessToken: newToken, refreshToken: newRefresh } = res.data;
          setTokens(newToken, newRefresh);
          accessToken = newToken;
        } catch (err) {
          logout();
          return Promise.reject(err);
        }
      } else {
        logout();
        return Promise.reject(new Error('Missing refresh token'));
      }
    }

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    config.headers.Accept = config.headers.Accept ?? 'application/json';

    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
