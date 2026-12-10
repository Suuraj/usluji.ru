import { z } from 'zod';

const optionalTrimmedString = (max: number, maxMessage: string) =>
  z
    .string()
    .trim()
    .max(max, maxMessage)
    .transform((val) => (val === '' ? null : val))
    .nullable()
    .optional();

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
    .number({ message: 'Укажите число' })
    .int('Бюджет должен быть целым числом')
    .positive('Бюджет должен быть больше нуля')
    .nullable()
    .optional(),
  address: optionalTrimmedString(200, 'Адрес не должен превышать 200 символов'),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
});

export type CreateOrderFormValues = z.input<typeof createOrderSchema>;
export type CreateOrderPayload = z.output<typeof createOrderSchema>;

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Укажите имя')
    .max(100, 'Имя не должно превышать 100 символов'),
  role: optionalTrimmedString(
    100,
    'Специализация не должна превышать 100 символов',
  ),
  description: optionalTrimmedString(
    3000,
    'Описание не должно превышать 3000 символов',
  ),
  address: optionalTrimmedString(200, 'Адрес не должен превышать 200 символов'),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
});

export type UpdateProfileFormValues = z.input<typeof updateProfileSchema>;
export type UpdateProfilePayload = z.output<typeof updateProfileSchema>;
