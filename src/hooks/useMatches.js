import { useMemo } from 'react';
import { findMatchesFor } from '../lib/matcher.js';

/**
 * Compute matches dynamically via useMemo (never stored in localStorage).
 */
export function useMatches(item, allItems) {
  return useMemo(() => findMatchesFor(item, allItems), [item, allItems]);
}

/**
 * Build a map of itemId -> match[] for all active items in a list.
 */
export function useMatchMap(targetItems, allItems) {
  return useMemo(() => {
    const map = new Map();
    if (!Array.isArray(targetItems) || !Array.isArray(allItems)) return map;
    for (const item of targetItems) {
      map.set(item.id, findMatchesFor(item, allItems));
    }
    return map;
  }, [targetItems, allItems]);
}
