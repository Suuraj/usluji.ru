import { describe, expect, it } from 'vitest';
import { orderSchema } from '@/features/orders/schemas';

describe('orderSchema', () => {
  it('trims required text and converts an empty optional address to null', () => {
    const result = orderSchema.safeParse({
      title: '  Починить кран  ',
      description: '  Течет вода  ',
      address: '   ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        title: 'Починить кран',
        description: 'Течет вода',
        address: null,
      });
    }
  });

  it('rejects blank titles and non-positive or fractional prices', () => {
    expect(
      orderSchema.safeParse({ title: ' ', description: 'Описание' }).success,
    ).toBe(false);
    expect(
      orderSchema.safeParse({
        title: 'Заказ',
        description: 'Описание',
        price: 0,
      }).success,
    ).toBe(false);
    expect(
      orderSchema.safeParse({
        title: 'Заказ',
        description: 'Описание',
        price: 1.5,
      }).success,
    ).toBe(false);
  });
});
