import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api';
import { orderKeys } from './orders';

export const responseKeys = {
  all: ['responses'] as const,
  myResponses: () => [...responseKeys.all, 'my'] as const,
  myOffers: () => [...responseKeys.all, 'offers'] as const,
  orderResponses: (orderId: string) =>
    [...responseKeys.all, 'order', orderId] as const,
};

export function useMyResponses(enabled = true) {
  return useQuery({
    queryKey: responseKeys.myResponses(),
    queryFn: () => api.getMyResponses(),
    enabled,
  });
}

export function useMyOffers(enabled = true) {
  return useQuery({
    queryKey: responseKeys.myOffers(),
    queryFn: () => api.getMyOffers(),
    enabled,
  });
}

export function useOrderResponses(orderId: string, enabled = true) {
  return useQuery({
    queryKey: responseKeys.orderResponses(orderId),
    queryFn: () => api.getOrderResponses(orderId),
    enabled: enabled && Boolean(orderId),
  });
}

export function useUpdateResponseStatus(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      responseId,
      status,
    }: {
      responseId: string;
      status: 'accepted' | 'rejected';
    }) => api.updateResponseStatus(responseId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: responseKeys.orderResponses(orderId),
      });
      queryClient.invalidateQueries({
        queryKey: orderKeys.detail(orderId),
      });
    },
  });
}
