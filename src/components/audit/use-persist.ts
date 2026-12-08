import { useEffect } from 'react';

/**
 * Persist a form value to localStorage and re-hydrate on mount.
 * Failures are swallowed (quota, private mode) — persistence is best-effort.
 */
export function usePersist<T>(key: string, value: T, setValue: (v: T) => void) {
  // Hydrate once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save on change (debounced by browser via rAF).
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, value]);
}
