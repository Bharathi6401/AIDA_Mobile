// import axios from 'axios';
// import { jwtDecode } from 'jwt-decode';
// import { useAuthStore } from '../store/useAuthStore';

// const apiClient = axios.create({
//     baseURL: process.env.EXPO_PUBLIC_API_URL,
// });

// const isTokenExpired = (token: string): boolean => {
//     try {
//         const decoded: any = jwtDecode(token);
//         const currentTime = Date.now() / 1000;
//         return decoded.exp < currentTime;
//     } catch (err) {
//         return true;
//     }
// };

// apiClient.interceptors.request.use(
//     async (config) => {
//         const { token, refreshToken, setTokens, logout } = useAuthStore.getState();
//         let accessToken = token;

//         if (accessToken && isTokenExpired(accessToken)) {
//             if (refreshToken) {
//                 try {
//                     const res = await axios.post(`${process.env.EXPO_REFRESH_URL}`, {
//                         refreshToken,
//                     });
//                     const { accessToken: newToken, refreshToken: newRefresh } = res.data;
//                     setTokens(newToken, newRefresh);
//                     accessToken = newToken;
//                 } catch (err) {
//                     logout();
//                     return Promise.reject(err);
//                 }
//             } else {
//                 logout();
//                 return Promise.reject(new Error('Missing refresh token'));
//             }
//         }

//         if (accessToken) {
//             config.headers.Authorization = `Bearer ${accessToken}`;
//         }

//         config.headers.Accept = config.headers.Accept ?? 'application/json';

//         return config;
//     },
//     (error) => Promise.reject(error)
// );

// export default apiClient;


import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useAuthStore } from '../store/useAuthStore';
import Constants from 'expo-constants';

const apiClient = axios.create({
    baseURL: Constants.expoConfig?.extra?.EXPO_PUBLIC_API_URL,
});

const refreshURL = Constants.expoConfig?.extra?.EXPO_REFRESH_URL;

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

    // Do NOT add token for login or refresh endpoints
    const noAuthNeeded = ['/users/auth/login_user', '/users/auth/refresh_token'];

    if (noAuthNeeded.some((path) => config.url?.includes(path))) {
      // Just return config without Authorization header
      return config;
    }

    let accessToken = token;

    if (accessToken && isTokenExpired(accessToken)) {
      if (refreshToken) {
        try {
          const res = await axios.post(refreshURL, {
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
