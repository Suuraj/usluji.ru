import { useLocationContext } from '@/features/location/context';
import { useOrders } from '@/features/orders/queries';
import { CatalogGrid } from '@/features/catalog/CatalogGrid';
import { OrderCard } from '@/features/catalog/OrderCard';
import { useCatalogParams } from '@/features/catalog/useCatalogParams';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';

export function OrdersPage() {
  useDocumentTitle('Заказы — Услужи');
  const { location } = useLocationContext();
  const params = useCatalogParams('orders');
  const { sortBy, searchQuery, category, minimum } = params;
  const query = useOrders({
    lat: location.lat,
    lng: location.lng,
    radius: location.radius * 1000,
    q: searchQuery.trim() || undefined,
    category: category || undefined,
    min: minimum || undefined,
    sort: sortBy,
  });
  const items = query.data?.pages.flat() ?? [];

  return (
    <CatalogGrid
      params={params}
      query={query}
      items={items}
      renderItem={(item) => <OrderCard key={item.id} order={item} />}
    />
  );
}
