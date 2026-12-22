import { z } from 'zod';

export const optionalTrimmedString = (max: number, maxMessage: string) =>
  z
    .string()
    .trim()
    .max(max, maxMessage)
    .transform((val) => (val === '' ? null : val))
    .nullable()
    .optional();

export const locationFields = {
  address: optionalTrimmedString(200, 'Адрес не должен превышать 200 символов'),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
};
