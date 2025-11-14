import axios from "axios";
import { refreshAccessToken } from "./authUtils";
import { getTokens } from "../store/authStoreCore";

const apiClient = axios.create({
  baseURL: "http://14.96.233.132:8000/api/",
  timeout: 10000,
});

apiClient.interceptors.request.use(
  async (config) => {
    if (config.url?.includes("/auth/refresh_token")) {
      const { token } = getTokens();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      config.headers.Accept = "application/json";
      return config;
    }

    try {
      const token = await refreshAccessToken();

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        console.warn("Token refresh failed, request might be unauthorized");
      }
    } catch (error) {
      // console.error("Error refreshing token:", error);
    }

    config.headers.Accept = config.headers.Accept ?? "application/json";

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // console.error("Authentication failed, redirect to login");
    }

    return Promise.reject(error);
  }
);

export default apiClient;
