export const formatPrice = (
  price: number | null | undefined,
): string | null => {
  if (price == null) return null;
  return `${price.toLocaleString('ru-RU')} ₽`;
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('ru-RU');
};

export const formatDistance = (
  meters: number | null | undefined,
): string | null => {
  if (meters == null) return null;
  if (meters < 1000) return `${Math.round(meters)} м`;
  const km = Math.round(meters / 1000);
  return `${km} км`;
};

export function formatPlace(item: {
  address?: string | null;
  distance?: number | null;
}) {
  return [item.address, formatDistance(item.distance)]
    .filter(Boolean)
    .join(' · ');
}

const dateFormatter = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'short',
});

export function formatPostedAt(value: string, now = Date.now()) {
  const date = new Date(value);
  const minutes = Math.floor((now - date.getTime()) / 60_000);
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин назад`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ч назад`;
  if (date.getFullYear() !== new Date(now).getFullYear())
    return formatDate(value);
  return dateFormatter.format(date);
}
