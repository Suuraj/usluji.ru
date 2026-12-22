export { api } from '@/shared/api/endpoints';
export { setOnUnauthorized } from '@/shared/api/client';
import type { components } from '@/shared/api/schema';

export type GeoPoint = components['schemas']['GeoPoint'];
export type Profile = components['schemas']['User'];
export type Order = components['schemas']['Order'];
export type Response = components['schemas']['Response'];
export type TelegramAuthRequest = components['schemas']['TelegramAuthRequest'];
export type CreateOrderRequest = components['schemas']['CreateOrderRequest'];
export type UpdateProfileRequest =
  components['schemas']['UpdateProfileRequest'];
