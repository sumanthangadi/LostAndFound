import { useState, useCallback, useEffect } from 'react';
import { safeGet, safeSet } from '../lib/storage.js';

/**
 * Sync a React state value with localStorage safely.
 * Exposes an optional onQuotaError callback when storage fills up.
 */
export function useLocalStorage(key, initialValue, onQuotaError) {
  const [storedValue, setStoredValue] = useState(() => {
    const existing = safeGet(key, undefined);
    if (existing !== undefined && existing !== null) {
      return existing;
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  const setValue = useCallback(
    (valueOrFn) => {
      setStoredValue((prev) => {
        const next = typeof valueOrFn === 'function' ? valueOrFn(prev) : valueOrFn;
        const result = safeSet(key, next);
        if (!result.ok && result.quotaExceeded && typeof onQuotaError === 'function') {
          onQuotaError(key);
        }
        return next;
      });
    },
    [key, onQuotaError]
  );

  // Sync across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch {
          // Ignore malformed external updates
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [storedValue, setValue];
}
