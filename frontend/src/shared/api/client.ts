import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from '@/shared/api/schema';

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:8080/api' : '/api');
let onUnauthorized: (() => void) | undefined;

const authMiddleware: Middleware = {
  async onRequest({ request }) {
    const token = localStorage.getItem('token');
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    return request;
  },
  async onResponse({ response }) {
    if (response.status === 401) {
      onUnauthorized?.();
    }
    return response;
  },
};

export const client = createClient<paths>({ baseUrl: API_URL });
client.use(authMiddleware);

export const setOnUnauthorized = (callback?: () => void) => {
  onUnauthorized = callback;
};
