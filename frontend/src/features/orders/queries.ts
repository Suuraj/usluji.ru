import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, type CreateOrderRequest } from '@/shared/api';
import {
  orderKeys,
  profileKeys,
  type GeoListParams,
} from '@/shared/api/queryKeys';
import { invalidateResponseData } from '@/features/activity/queries';
import { getNextPageParam } from '@/shared/api/pagination';
import { getErrorMessage } from '@/shared/lib/errors';
import { createCardLoader } from './cardLoader';
import { toast } from 'sonner';

export function useOrders(params: GeoListParams, enabled = true) {
  return useInfiniteQuery({
    queryKey: orderKeys.list(params),
    queryFn: ({ pageParam }) => api.getOrders({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam,
    enabled,
  });
}

export function useUserOrders(userId: string, enabled = true) {
  return useQuery({
    queryKey: orderKeys.user(userId),
    queryFn: () => api.getUserOrders(userId),
    enabled: enabled && Boolean(userId),
  });
}

export function useInfiniteUserOrders(userId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: [...orderKeys.user(userId), 'infinite'] as const,
    queryFn: ({ pageParam }) => api.getUserOrders(userId, pageParam),
    initialPageParam: 1,
    getNextPageParam,
    enabled: enabled && Boolean(userId),
  });
}

const loadCard = createCardLoader(api.lookupOrders);

export function useOrderCard(id: string) {
  return useQuery({
    queryKey: [...orderKeys.all, 'card', id],
    queryFn: () => loadCard(id),
  });
}

export function useOrder(orderId: string, viewerId?: string) {
  return useQuery({
    queryKey: [...orderKeys.detail(orderId), viewerId],
    queryFn: () => api.getOrder(orderId),
    enabled: Boolean(orderId),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrderRequest) => api.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: profileKeys.details() });
    },
  });
}

export function useRespondToOrder(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.respondToOrder(orderId),
    onSuccess: async () => {
      await invalidateResponseData(queryClient, orderId);
      toast.success('Отклик отправлен');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось откликнуться'));
    },
  });
}
