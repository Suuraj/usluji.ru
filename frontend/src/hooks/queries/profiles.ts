import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type UpdateProfileRequest } from '../../api';
import type { GeoListParams } from './orders';
import { responseKeys } from './responses';

export const profileKeys = {
  all: ['profiles'] as const,
  lists: () => [...profileKeys.all, 'list'] as const,
  list: (params: GeoListParams) => [...profileKeys.lists(), params] as const,
  details: () => [...profileKeys.all, 'detail'] as const,
  detail: (id: string, hideOrders = false) =>
    [...profileKeys.details(), id, { hideOrders }] as const,
};

export function useProfiles(params: GeoListParams, enabled = true) {
  return useQuery({
    queryKey: profileKeys.list(params),
    queryFn: () => api.getProfiles(params),
    enabled,
  });
}

export function useProfile(
  profileId: string,
  hideOrders = false,
  enabled = true,
) {
  return useQuery({
    queryKey: profileKeys.detail(profileId, hideOrders),
    queryFn: () => api.getProfile(profileId, hideOrders),
    enabled: enabled && Boolean(profileId),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => api.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

export function useOfferToUser(profileId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => api.offerToUser(profileId, orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: responseKeys.myOffers() });
    },
  });
}
