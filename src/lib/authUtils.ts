import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useAuthStore } from '../store/useAuthStore';

export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded: any = jwtDecode(token);
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch {
    return true;
  }
};

export const refreshAccessToken = async (): Promise<string | null> => {
  const { token, refreshToken, setTokens, logout } = useAuthStore.getState();

  let accessToken = token;

  if (accessToken && isTokenExpired(accessToken)) {
    if (!refreshToken) {
      logout();
      return null;
    }

    try {
      const res = await axios.post('http://192.168.0.6:8000/api/users/auth/refresh_token', {
        refreshToken,
      });

      const { accessToken: newToken, refreshToken: newRefresh } = res.data;
      setTokens(newToken, newRefresh);
      return newToken;
    } catch (err) {
      logout();
      return null;
    }
  }

  return accessToken;
};
