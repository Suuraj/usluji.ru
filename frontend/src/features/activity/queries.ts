import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { api } from '@/shared/api';
import { getNextPageParam } from '@/shared/api/pagination';
import { orderKeys, profileKeys } from '@/shared/api/queryKeys';
import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/lib/errors';

export const responseKeys = {
  all: ['responses'] as const,
  counts: ['responses', 'counts'] as const,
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

export function useActivityCounts() {
  return useQuery({
    queryKey: responseKeys.counts,
    queryFn: api.getActivityCounts,
  });
}

const activityLists = {
  responses: api.getMyResponses,
  offers: api.getMyOffers,
  sent: api.getMySentOffers,
};

export type ActivityList = keyof typeof activityLists;

export function useActivityList(list: ActivityList) {
  return useInfiniteQuery({
    queryKey: [...responseKeys.all, list],
    queryFn: ({ pageParam }) => activityLists[list](pageParam),
    initialPageParam: 1,
    getNextPageParam,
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
    onSettled: (_, _error, { orderId }) =>
      invalidateResponseData(queryClient, orderId),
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
    onSettled: (_, _error, { orderId }) =>
      invalidateResponseData(queryClient, orderId),
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось отменить отправку'));
    },
  });
}
