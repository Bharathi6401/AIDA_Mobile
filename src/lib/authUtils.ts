import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { getTokens, applyTokens, clearTokens } from '../store/authStoreCore';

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
    const { token, refreshToken } = getTokens();

    if (token && isTokenExpired(token)) {
        if (!refreshToken) {
            clearTokens();
            return null;
        }

        try {
            const res = await axios.post('https://dba8b65eb0e6.ngrok-free.app/api/users/auth/refresh_token', {
                refreshToken,
            });

            const { accessToken: newToken, refreshToken: newRefresh } = res.data;
            applyTokens(newToken, newRefresh);
            return newToken;
        } catch (err) {
            clearTokens();
            return null;
        }
    }

    return token;
};
