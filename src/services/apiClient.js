import axios from "axios";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");
export const AUTH_STORAGE_KEYS = {
  user: "user",
  token: "token",
};

const AUTH_ERROR_EVENT = "farmconnect:auth-error";

export const getStoredAuthUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEYS.user) || "null");
  } catch {
    return null;
  }
};

export const getStoredToken = () => localStorage.getItem(AUTH_STORAGE_KEYS.token);

export const persistAuthSession = ({ user, token }) => {
  localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user || null));
  localStorage.setItem(AUTH_STORAGE_KEYS.token, token || "");
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_STORAGE_KEYS.user);
  localStorage.removeItem(AUTH_STORAGE_KEYS.token);
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const shouldSkipAuth = config?.skipAuth === true;
  const token = getStoredToken();

  if (!shouldSkipAuth && token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      window.dispatchEvent(new CustomEvent(AUTH_ERROR_EVENT, { detail: { status } }));
    }

    return Promise.reject(error);
  }
);

export const extractResponseData = (response) => response?.data;

export const extractApiErrorMessage = (error, fallbackMessage) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallbackMessage ||
    "Something went wrong. Please try again."
  );
};

export const authErrorEventName = AUTH_ERROR_EVENT;
