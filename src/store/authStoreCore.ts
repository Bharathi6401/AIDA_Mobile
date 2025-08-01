import { useAuthStore } from './useAuthStore';

export const getTokens = () => {
  const { token, refreshToken } = useAuthStore.getState();
  return { token, refreshToken };
};

export const applyTokens = (token: string, refreshToken: string) => {
  useAuthStore.getState().setTokens(token, refreshToken);
};

export const clearTokens = () => {
  useAuthStore.getState().logout();
};
