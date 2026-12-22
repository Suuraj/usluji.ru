import { describe, expect, it, vi } from 'vitest';
import { createCardLoader } from './cardLoader';
import type { Order } from '@/shared/api';

function card(n: number): Order {
  return {
    id: '20000000-0000-4000-8000-' + String(n).padStart(12, '0'),
    title: 'Заказ',
    price: null,
    description: 'Описание',
    user_id: 'owner',
    created_at: '2026-01-01T00:00:00Z',
  };
}

describe('order card batches', () => {
  it('matches by ID, skips invalid input and handles deleted orders', async () => {
    const lookup = vi.fn(async () => [card(3), card(1)]);
    const load = createCardLoader(lookup);
    expect(
      await Promise.all([
        load(card(1).id),
        load('invalid'),
        load(card(2).id),
        load(card(3).id),
        load(card(1).id),
      ]),
    ).toEqual([card(1), null, null, card(3), card(1)]);
    expect(lookup).toHaveBeenCalledExactlyOnceWith([
      card(1).id,
      card(2).id,
      card(3).id,
    ]);
  });
  it('limits requests to 20 IDs and accepts a later retry', async () => {
    const lookup = vi.fn(async (ids: string[]) =>
      ids.map((id) => ({ ...card(0), id })),
    );
    const load = createCardLoader(lookup);
    const orders = Array.from({ length: 41 }, (_, i) => card(i));
    expect(await Promise.all(orders.map((o) => load(o.id)))).toEqual(orders);
    expect(lookup.mock.calls.map(([ids]) => ids.length)).toEqual([20, 20, 1]);
    lookup.mockRejectedValueOnce(new Error('offline'));
    await expect(load(card(1).id)).rejects.toThrow('offline');
    expect(await load(card(1).id)).toEqual(card(1));
  });
});
