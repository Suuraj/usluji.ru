import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, type UpdateProfileRequest } from '@/shared/api';
import {
  profileKeys,
  orderKeys,
  type GeoListParams,
} from '@/shared/api/queryKeys';
import { invalidateResponseData } from '@/features/activity/queries';
import { getNextPageParam } from '@/shared/api/pagination';
import { getErrorMessage } from '@/shared/lib/errors';
import { toast } from 'sonner';

export function useProfiles(params: GeoListParams, enabled = true) {
  return useInfiniteQuery({
    queryKey: profileKeys.list(params),
    queryFn: ({ pageParam }) => api.getProfiles({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam,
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
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось сохранить профиль'));
    },
  });
}

export function useOfferToUser(profileId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => api.offerToUser(profileId, orderId),
    onSuccess: async (_, orderId) => {
      await invalidateResponseData(queryClient, orderId);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Не удалось предложить заказ'));
    },
  });
}
