import { createContext, useContext, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/useAuth';
import { api } from '@/shared/api';
import { toast } from 'sonner';
import { getJson, setJson } from '@/shared/lib/storage';

const key = 'saved_order_ids';
const listeners = new Set<() => void>();

function readIds(): string[] {
  const values = getJson<unknown>(key);
  return Array.isArray(values)
    ? [...new Set(values.filter((id): id is string => typeof id === 'string'))]
    : [];
}

let ids = readIds();

function refresh() {
  ids = readIds();
  listeners.forEach((listener) => listener());
}

function syncTab(event: StorageEvent) {
  if (event.key === key || event.key === null) refresh();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', syncTab);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', syncTab);
  };
}

function toggle(id: string) {
  const saved = ids.includes(id);
  const updated = saved ? ids.filter((item) => item !== id) : [id, ...ids];
  if (!setJson(key, updated)) {
    toast.error('Не удалось сохранить закладки в браузере');
    return;
  }
  refresh();
  toast.success(
    saved ? 'Заказ удалён из закладок' : 'Заказ сохранён на этом устройстве',
  );
}

type Action =
  { type: 'save' | 'import'; ids: string[] } | { type: 'remove'; id: string };

export function useBookmarks() {
  const { user } = useAuth();
  const local = useSyncExternalStore(subscribe, () => ids);
  const client = useQueryClient();
  const queryKey = ['saved-orders', user?.id];
  const query = useQuery({
    queryKey,
    queryFn: api.getSavedOrders,
    enabled: !!user,
    refetchOnWindowFocus: 'always',
    refetchInterval: 60000,
  });
  const saved = user ? (query.data ?? []) : local;
  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      if (action.type === 'remove') {
        await api.removeSavedOrder(action.id);
        return [];
      }
      return api.saveOrders(action.ids);
    },
    onSuccess: async (confirmed, action) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData<string[]>(queryKey, (previous) => {
        if (!previous) return previous;
        if (action.type === 'remove')
          return previous.filter((id) => id !== action.id);
        return [...new Set([...confirmed, ...previous])];
      });
      if (action.type === 'import') {
        const transferred = new Set(confirmed);
        if (
          !setJson(
            key,
            readIds().filter((id) => !transferred.has(id)),
          )
        ) {
          toast.error('Не удалось убрать закладки из браузера');
        }
        refresh();
        toast.success(
          `Перенесено закладок: ${confirmed.length} из ${action.ids.length}`,
        );
      } else if (action.type === 'remove') {
        toast.success('Заказ удалён из закладок');
      } else if (confirmed.length) {
        toast.success('Заказ сохранён в аккаунте');
      } else {
        toast.error('Заказ больше недоступен');
      }
      await client.invalidateQueries({ queryKey });
    },
    onError: () =>
      toast.error('Не удалось обновить закладки. Попробуйте ещё раз.'),
  });
  return {
    ids: saved,
    loading: !!user && query.isPending,
    error: !!user && query.isError && !query.data,
    retry: query.refetch,
    busy: !!user && mutation.isPending,
    localCount: user ? local.length : 0,
    transfer: () => mutation.mutate({ type: 'import', ids: local }),
    toggle: (id: string) => {
      if (!user) return toggle(id);
      if (!query.data) {
        void query.refetch();
        toast.error('Загружаем закладки. Попробуйте ещё раз.');
        return;
      }
      mutation.mutate(
        saved.includes(id)
          ? { type: 'remove', id }
          : { type: 'save', ids: [id] },
      );
    },
  };
}
export const SavedContext = createContext<ReturnType<
  typeof useBookmarks
> | null>(null);
export function useSavedOrders() {
  const value = useContext(SavedContext);
  if (!value) throw new Error('Missing SavedProvider');
  return value;
}
