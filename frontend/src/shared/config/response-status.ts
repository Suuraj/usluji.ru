import type { Response } from '@/shared/api';

type ResponseStatusTone = 'warning' | 'success' | 'destructive';

export const RESPONSE_STATUS_META = {
  pending: {
    apply: 'На рассмотрении',
    offer: 'На рассмотрении',
    tone: 'warning',
  },
  accepted: { apply: 'Принят', offer: 'Принято', tone: 'success' },
  rejected: { apply: 'Отклонён', offer: 'Отклонено', tone: 'destructive' },
} satisfies Record<
  Response['status'],
  Record<Response['type'], string> & { tone: ResponseStatusTone }
>;
