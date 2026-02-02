// src/lib/axios.ts
import axios from 'axios';
import { ACCESS_TOKEN_KEY } from '@/auth/auth.storage';
import { triggerGlobalLogout } from '@/auth/auth.events';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

/* ============================
   REQUEST INTERCEPTOR
============================ */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* ============================
   RESPONSE INTERCEPTOR
============================ */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      triggerGlobalLogout();
    }
    return Promise.reject(error);
  },
);
