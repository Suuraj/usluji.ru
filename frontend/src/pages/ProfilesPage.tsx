import { useLocationContext } from '@/features/location/context';
import { useProfiles } from '@/features/profiles/queries';
import { CatalogGrid } from '@/features/catalog/CatalogGrid';
import { ProfileCard } from '@/features/catalog/ProfileCard';
import { useCatalogParams } from '@/features/catalog/useCatalogParams';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';

export function ProfilesPage() {
  useDocumentTitle('Исполнители — Услужи');
  const { location } = useLocationContext();
  const params = useCatalogParams('profiles');
  const { sortBy, searchQuery, category, minimum } = params;
  const query = useProfiles({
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
      profiles
      params={params}
      query={query}
      items={items}
      renderItem={(item) => <ProfileCard key={item.id} profile={item} />}
    />
  );
}
