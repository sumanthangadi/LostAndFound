import { describe, it, expect, beforeEach } from 'vitest';
import { STORAGE_KEYS } from '../config/config.js';
import { createSeedUsers } from '../lib/seed.js';
import { safeGet, safeSet } from '../lib/storage.js';
import { buildInitialState, mergeUniqueUsers, persistUserSelection } from './AppContext.jsx';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

describe('user persistence and reload state', () => {
  beforeEach(() => {
    globalThis.window = {
      localStorage: createMemoryStorage(),
    };
  });

  it('seeds default users only when the "users" key does not exist', () => {
    const initial = buildInitialState();
    expect(initial.users).toEqual(createSeedUsers());
    expect(safeGet(STORAGE_KEYS.users)).toEqual(createSeedUsers());
  });

  it('persists a newly added user immediately and retains it after reloading state', () => {
    const initial = buildInitialState();
    const updated = persistUserSelection(initial.users, '  Kiran  ');
    expect(updated.currentUser).toBe('Kiran');
    expect(updated.users).toContain('Kiran');

    // Simulate page refresh by rebuilding initial state from localStorage
    const reloaded = buildInitialState();
    expect(reloaded.currentUser).toBe('Kiran');
    expect(reloaded.users).toContain('Kiran');
    expect(reloaded.needsNameModal).toBe(false);
  });

  it('does not overwrite saved users with seed users when "users" key already exists', () => {
    safeSet(STORAGE_KEYS.users, ['CustomOnly']);
    safeSet(STORAGE_KEYS.currentUser, 'CustomOnly');
    safeSet(STORAGE_KEYS.items, []);

    const reloaded = buildInitialState();
    expect(reloaded.users).toEqual(['CustomOnly']);
    expect(reloaded.currentUser).toBe('CustomOnly');
  });

  it('merges saved users, currentUser, and item ownerNames without case-insensitive duplicates', () => {
    safeSet(STORAGE_KEYS.users, ['Priya', 'Rahul']);
    safeSet(STORAGE_KEYS.currentUser, 'priya ');
    safeSet(STORAGE_KEYS.items, [
      { id: '1', ownerName: '  rahul  ' },
      { id: '2', ownerName: 'Meera' },
    ]);

    const reloaded = buildInitialState();
    expect(reloaded.users).toEqual(['Priya', 'Rahul', 'Meera']);
    expect(reloaded.currentUser).toBe('Priya');
    expect(mergeUniqueUsers(['priya', 'Priya ', 'ANJALI', 'anjali'])).toEqual([
      'priya',
      'ANJALI',
    ]);
  });
});
