import type { Response } from '@/shared/api';

type ResponseStatusTone = 'warning' | 'success' | 'destructive';

export const RESPONSE_STATUS_META = {
  pending: { label: 'На рассмотрении', tone: 'warning' },
  accepted: { label: 'Принят', tone: 'success' },
  rejected: { label: 'Отклонен', tone: 'destructive' },
} satisfies Record<
  Response['status'],
  { label: string; tone: ResponseStatusTone }
>;
