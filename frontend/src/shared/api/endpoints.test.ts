import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './endpoints';

const request = vi.hoisted(() => vi.fn());
vi.mock('./client', () => ({
  client: {
    GET: request,
    POST: request,
    PUT: request,
    PATCH: request,
    DELETE: request,
  },
}));

afterEach(() => request.mockReset());

describe('API responses', () => {
  it('accepts a successful empty response for mutations', async () => {
    for (const [status, send] of [
      [201, () => api.respondToOrder('order')],
      [201, () => api.offerToUser('user', 'order')],
      [200, () => api.updateProfile({ name: 'Ирина' })],
      [200, () => api.updateResponseStatus('response', 'accepted')],
      [204, () => api.deleteResponse('response')],
    ] as const) {
      request.mockResolvedValueOnce({
        response: new Response(null, { status }),
      });
      await expect(send()).resolves.toBeUndefined();
    }
  });

  it('updates the selected order and clears optional fields', async () => {
    const body = {
      title: 'Доставка',
      description: 'Забрать букет',
      address: null,
      price: null,
      lat: null,
      lng: null,
    };
    request.mockResolvedValueOnce({
      response: new Response(null, { status: 204 }),
    });
    await expect(api.updateOrder('one', body)).resolves.toBeUndefined();
    expect(request).toHaveBeenCalledWith('/orders/{id}', {
      params: { path: { id: 'one' } },
      body,
    });
  });

  it('fetches each activity list by page and counts separately', async () => {
    request.mockResolvedValue({ data: [], response: new Response() });
    await api.getMyResponses(2);
    await api.getMyOffers(2);
    await api.getMySentOffers(2);
    await api.getActivityCounts();
    const params = { params: { query: { page: 2 } } };
    expect(request.mock.calls).toEqual([
      ['/my/responses', params],
      ['/my/offers', params],
      ['/my/sent-offers', params],
      ['/my/activity-counts'],
    ]);
  });

  it('reports a duplicate offer to the sender', async () => {
    request.mockResolvedValueOnce({
      error: { error: 'Предложение уже отправлено' },
      response: new Response(null, { status: 409 }),
    });
    await expect(api.offerToUser('user', 'order')).rejects.toThrow(
      'Предложение уже отправлено',
    );
  });

  it('rejects a missing payload for orders', async () => {
    request.mockResolvedValueOnce({
      response: new Response(null, { status: 200 }),
    });
    await expect(api.getOrder('order')).rejects.toThrow();
  });

  it('does not turn a failed mutation into a confirmation', async () => {
    request.mockResolvedValueOnce({
      error: { error: 'Не найдено' },
      response: new Response(null, { status: 404 }),
    });
    await expect(api.deleteResponse('response')).rejects.toThrow('Не найдено');
  });
});
