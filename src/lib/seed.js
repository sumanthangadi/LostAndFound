import { DEMO_USERS } from '../config/config.js';

/**
 * Start with an empty items list (no pre-seeded demo items).
 */
export function createSeedItems() {
  return [];
}

export function createSeedUsers() {
  return [...DEMO_USERS];
}
