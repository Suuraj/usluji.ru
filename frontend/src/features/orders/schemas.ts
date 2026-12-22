import { z } from 'zod';

import { locationFields } from '@/shared/lib/formSchemas';

export const createOrderSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Укажите название заказа')
    .max(100, 'Название не должно превышать 100 символов'),
  description: z
    .string()
    .trim()
    .min(1, 'Добавьте описание заказа')
    .max(3000, 'Описание не должно превышать 3000 символов'),
  price: z
    .union([
      z.number(),
      z
        .string()
        .trim()
        .regex(/^[0-9 ]*$/, 'Введите сумму цифрами')
        .transform((value) =>
          value ? Number(value.replaceAll(' ', '')) : null,
        ),
    ])
    .pipe(
      z
        .number({ message: 'Укажите число' })
        .int('Бюджет должен быть целым числом')
        .positive('Бюджет должен быть больше нуля')
        .nullable(),
    )
    .nullable()
    .optional(),
  ...locationFields,
});

export type CreateOrderFormValues = z.input<typeof createOrderSchema>;
export type CreateOrderPayload = z.output<typeof createOrderSchema>;
