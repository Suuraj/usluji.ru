import { z } from 'zod';

import {
  locationFields,
  optionalTrimmedString,
} from '@/shared/lib/formSchemas';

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
  ...locationFields,
});

export type UpdateProfileFormValues = z.input<typeof updateProfileSchema>;
export type UpdateProfilePayload = z.output<typeof updateProfileSchema>;
