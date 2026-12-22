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
