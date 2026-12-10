import createClient, { type Middleware } from 'openapi-fetch';
import type { components, paths } from './schema';

export type GeoPoint = components['schemas']['GeoPoint'];
export type Profile = components['schemas']['User'];
export type Order = components['schemas']['Order'];
export type Response = components['schemas']['Response'];
export type TelegramAuthRequest = components['schemas']['TelegramAuthRequest'];
export type CreateOrderRequest = components['schemas']['CreateOrderRequest'];
export type UpdateProfileRequest =
  components['schemas']['UpdateProfileRequest'];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const authMiddleware: Middleware = {
  async onRequest({ request }) {
    const token = localStorage.getItem('token');
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    return request;
  },
};

const client = createClient<paths>({ baseUrl: API_URL });
client.use(authMiddleware);

function unwrap<T>(result: { data?: T; error?: unknown }): T {
  if (result.error !== undefined) {
    const err = result.error as { error?: string } | undefined;
    throw new Error(err?.error || 'Server error');
  }
  return result.data as T;
}

export const api = {
  auth: async (tgData: TelegramAuthRequest) =>
    unwrap(await client.POST('/auth', { body: tgData })),

  getOrders: async (params: {
    lat: number;
    lng: number;
    radius: number;
    page?: number;
  }) =>
    unwrap(
      await client.GET('/orders', {
        params: { query: { ...params, page: params.page ?? 1 } },
      }),
    ),

  getOrder: async (id: string) =>
    unwrap(await client.GET('/orders/{id}', { params: { path: { id } } })),

  createOrder: async (data: CreateOrderRequest) =>
    unwrap(await client.POST('/orders', { body: data })),

  respondToOrder: async (id: string) =>
    unwrap(
      await client.POST('/orders/{id}/respond', { params: { path: { id } } }),
    ),

  getProfiles: async (params: {
    lat: number;
    lng: number;
    radius: number;
    page?: number;
  }) =>
    unwrap(
      await client.GET('/profiles', {
        params: { query: { ...params, page: params.page ?? 1 } },
      }),
    ),

  getProfile: async (id: string, hideOrders = false) =>
    unwrap(
      await client.GET('/profiles/{id}', {
        params: {
          path: { id },
          query: hideOrders ? { hide_orders: true } : undefined,
        },
      }),
    ),

  updateProfile: async (data: UpdateProfileRequest) =>
    unwrap(await client.PUT('/profile', { body: data })),

  offerToUser: async (profileId: string, orderId: string) =>
    unwrap(
      await client.POST('/profiles/{id}/offer', {
        params: { path: { id: profileId } },
        body: { order_id: orderId },
      }),
    ),

  getMyResponses: async () => unwrap(await client.GET('/my/responses')),

  getMyOffers: async () => unwrap(await client.GET('/my/offers')),

  getOrderResponses: async (id: string) =>
    unwrap(
      await client.GET('/orders/{id}/responses', { params: { path: { id } } }),
    ),

  updateResponseStatus: async (id: string, status: 'accepted' | 'rejected') =>
    unwrap(
      await client.PATCH('/responses/{id}/status', {
        params: { path: { id } },
        body: { status },
      }),
    ),
};
