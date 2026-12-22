import { z } from 'zod';
import type { CreateOrderFormValues } from './schemas';

const draftSchema = z.object({
  title: z.string(),
  description: z.string(),
  address: z.string(),
  price: z.string().or(z.number()).nullable(),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
});

export function loadDraft(key: string) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    return draftSchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

export function saveDraft(key: string, values: CreateOrderFormValues | null) {
  try {
    if (
      values &&
      Object.values(values).some((value) => value != null && value !== '')
    ) {
      sessionStorage.setItem(key, JSON.stringify(values));
      return 'saved';
    }
    sessionStorage.removeItem(key);
    return 'empty';
  } catch {
    return 'unavailable';
  }
}
