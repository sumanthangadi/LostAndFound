/**
 * Safe localStorage helpers with JSON try/catch and quota error detection.
 */

export function isQuotaError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

export function hasStorageKey(key) {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

export function safeGet(key, fallback = null) {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Returns { ok: boolean, quotaExceeded: boolean, error?: Error }.
 */
export function safeSet(key, value) {
  try {
    if (typeof window === 'undefined') {
      return { ok: false, quotaExceeded: false };
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, quotaExceeded: false };
  } catch (err) {
    return {
      ok: false,
      quotaExceeded: isQuotaError(err),
      error: err,
    };
  }
}

export function safeRemove(key) {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}
