import type { Order } from '@/shared/api';
import { PAGE_SIZE } from '@/shared/api/pagination';

export function createCardLoader(lookup: (ids: string[]) => Promise<Order[]>) {
  let batch: { ids: string[]; result: Promise<Order[]> } | undefined;

  return async (id: string) => {
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return null;
    if (!batch || batch.ids.length === PAGE_SIZE) {
      const ids: string[] = [];
      const result = Promise.resolve().then(() => {
        if (batch?.ids === ids) batch = undefined;
        return lookup(ids);
      });
      batch = { ids, result };
    }
    const key = id.toLowerCase();
    if (!batch.ids.includes(key)) batch.ids.push(key);
    const orders = await batch.result;
    return orders.find((order) => order.id === key) ?? null;
  };
}
