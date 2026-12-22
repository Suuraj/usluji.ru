export interface Coordinates {
  lat: number;
  lng: number;
}

export function getCurrentPosition(
  onSuccess: (coordinates: Coordinates) => void,
  onError: (message: string) => void,
) {
  if (!navigator.geolocation) {
    onError('Ваш браузер не поддерживает определение геолокации');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => onSuccess({ lat: coords.latitude, lng: coords.longitude }),
    (error) =>
      onError(
        error.code === error.PERMISSION_DENIED
          ? 'Разрешите доступ к геолокации в браузере'
          : 'Не удалось определить местоположение',
      ),
    { enableHighAccuracy: false, timeout: 10000 },
  );
}
