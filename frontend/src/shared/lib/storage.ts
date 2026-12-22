export function getJson<T>(key: string): T | null {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? null : (JSON.parse(value) as T);
  } catch {
    return null;
  }
}

export function setJson<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value);
    if (serialized === undefined) return false;
    window.localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}
