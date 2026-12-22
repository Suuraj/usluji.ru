import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { api } from '@/shared/api';
import { orderKeys, profileKeys } from '@/shared/api/queryKeys';
import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/lib/errors';

export const responseKeys = {
  all: ['responses'] as const,
  myResponses: () => [...responseKeys.all, 'my'] as const,
  myOffers: () => [...responseKeys.all, 'offers'] as const,
  orderResponses: (orderId: string) =>
    [...responseKeys.all, 'order', orderId] as const,
};

export function invalidateResponseData(
  queryClient: QueryClient,
  orderId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: profileKeys.details() }),
    queryClient.invalidateQueries({ queryKey: responseKeys.all }),
    queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
  ]);
}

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

export function useUpdateResponseStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      responseId,
      status,
    }: {
      responseId: string;
      status: 'accepted' | 'rejected';
      orderId: string;
    }) => api.updateResponseStatus(responseId, status),
    onSuccess: async (_, { orderId }) => {
      await invalidateResponseData(queryClient, orderId);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось обновить отклик'));
    },
  });
}

export function useDeleteResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ responseId }: { responseId: string; orderId: string }) =>
      api.deleteResponse(responseId),
    onSuccess: async (_, { orderId }) => {
      await invalidateResponseData(queryClient, orderId);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось удалить отклик'));
    },
  });
}
