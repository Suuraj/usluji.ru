import { getErrorMessage } from '@/shared/lib/errors';
import { client } from '@/shared/api/client';
import type { components, operations } from '@/shared/api/schema';

type GeoListParams = NonNullable<
  operations['getOrders']['parameters']['query']
>;
type UpdateResponseStatusRequest =
  components['schemas']['UpdateResponseStatusRequest'];

function checkStatus(result: { error?: unknown; response: Response }) {
  if (!result.response.ok) {
    throw new Error(
      getErrorMessage(result.error, 'Не удалось выполнить запрос'),
    );
  }
}

function unwrap<T>(result: {
  data?: T;
  error?: unknown;
  response: Response;
}): T {
  checkStatus(result);
  if (result.data === undefined) {
    throw new Error('Не удалось выполнить запрос');
  }
  return result.data;
}

export const api = {
  getSavedOrders: async () => unwrap(await client.GET('/my/saved-orders')),
  saveOrders: async (ids: string[]) =>
    unwrap(await client.POST('/my/saved-orders', { body: ids })),
  removeSavedOrder: async (id: string) =>
    checkStatus(
      await client.DELETE('/my/saved-orders/{id}', {
        params: { path: { id } },
      }),
    ),

  startTelegramLogin: async (signal: AbortSignal) =>
    unwrap(await client.GET('/auth/telegram', { signal })),
  auth: async (tgData: components['schemas']['TelegramAuthRequest']) =>
    unwrap(await client.POST('/auth', { body: tgData })),

  lookupOrders: async (ids: string[]) =>
    unwrap(await client.POST('/orders/lookup', { body: ids })),
  getOrders: async (params: GeoListParams) =>
    unwrap(
      await client.GET('/orders', {
        params: { query: { ...params, page: params.page ?? 1 } },
      }),
    ),

  getOrder: async (id: string) =>
    unwrap(await client.GET('/orders/{id}', { params: { path: { id } } })),

  getUserOrders: async (id: string, page = 1) =>
    unwrap(
      await client.GET('/profiles/{id}/orders', {
        params: { path: { id }, query: { page } },
      }),
    ),

  createOrder: async (data: components['schemas']['OrderInput']) =>
    unwrap(await client.POST('/orders', { body: data })),

  updateOrder: async (id: string, data: components['schemas']['OrderInput']) =>
    checkStatus(
      await client.PUT('/orders/{id}', {
        params: { path: { id } },
        body: data,
      }),
    ),

  respondToOrder: async (id: string) =>
    checkStatus(
      await client.POST('/orders/{id}/respond', { params: { path: { id } } }),
    ),

  getProfiles: async (params: GeoListParams) =>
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

  updateProfile: async (data: components['schemas']['UpdateProfileRequest']) =>
    checkStatus(await client.PUT('/profile', { body: data })),

  offerToUser: async (profileId: string, orderId: string) =>
    checkStatus(
      await client.POST('/profiles/{id}/offer', {
        params: { path: { id: profileId } },
        body: { order_id: orderId },
      }),
    ),

  getActivityCounts: async () =>
    unwrap(await client.GET('/my/activity-counts')),

  getMyResponses: async (page: number) =>
    unwrap(await client.GET('/my/responses', { params: { query: { page } } })),

  getMyOffers: async (page: number) =>
    unwrap(await client.GET('/my/offers', { params: { query: { page } } })),

  getMySentOffers: async (page: number) =>
    unwrap(
      await client.GET('/my/sent-offers', { params: { query: { page } } }),
    ),

  getOrderResponses: async (id: string) =>
    unwrap(
      await client.GET('/orders/{id}/responses', { params: { path: { id } } }),
    ),

  updateResponseStatus: async (
    id: string,
    status: UpdateResponseStatusRequest['status'],
  ) =>
    checkStatus(
      await client.PATCH('/responses/{id}/status', {
        params: { path: { id } },
        body: { status },
      }),
    ),

  deleteResponse: async (id: string) =>
    checkStatus(
      await client.DELETE('/responses/{id}', { params: { path: { id } } }),
    ),
};
