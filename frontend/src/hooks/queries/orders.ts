import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type CreateOrderRequest } from '../../api';
import { responseKeys } from './responses';

export interface GeoListParams {
  lat: number;
  lng: number;
  radius: number;
  page?: number;
}

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params: GeoListParams) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
};

export function useOrders(params: GeoListParams, enabled = true) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => api.getOrders(params),
    enabled,
  });
}

export function useOrder(orderId: string, enabled = true) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => api.getOrder(orderId),
    enabled: enabled && Boolean(orderId),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrderRequest) => api.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
    },
  });
}

export function useRespondToOrder(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.respondToOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: responseKeys.myResponses() });
      queryClient.invalidateQueries({
        queryKey: responseKeys.orderResponses(orderId),
      });
    },
  });
}
