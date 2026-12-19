import { createContext, useContext, useReducer, useEffect, useCallback, useMemo, useRef } from 'react';
import { STORAGE_KEYS, DEMO_USERS, TOAST_DURATION_MS } from '../config/config.js';
import { hasStorageKey, safeGet, safeSet } from '../lib/storage.js';
import { createSeedItems, createSeedUsers } from '../lib/seed.js';
import { generateId, getPairKey } from '../lib/utils.js';

const AppContext = createContext(null);

/**
 * Merge name lists while trimming whitespace and deduplicating case-insensitively.
 */
export function mergeUniqueUsers(...lists) {
  const seen = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const raw of list) {
      if (typeof raw !== 'string') continue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, trimmed);
      }
    }
  }
  return Array.from(seen.values());
}

/**
 * Resolve and persist a user switch or addition immediately in localStorage.
 */
export function persistUserSelection(currentUsers, rawName) {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return null;
  const existing = currentUsers.find((u) => u.toLowerCase() === trimmed.toLowerCase());
  const canonical = existing || trimmed;
  const nextUsers = existing ? currentUsers : mergeUniqueUsers(currentUsers, [canonical]);
  safeSet(STORAGE_KEYS.users, nextUsers);
  safeSet(STORAGE_KEYS.currentUser, canonical);
  return { users: nextUsers, currentUser: canonical };
}

export function buildInitialState() {
  const hasItems = hasStorageKey(STORAGE_KEYS.items);
  const rawItems = hasItems ? safeGet(STORAGE_KEYS.items, []) : createSeedItems();
  const items = Array.isArray(rawItems) ? rawItems : [];
  if (!hasItems) {
    safeSet(STORAGE_KEYS.items, items);
  }

  const hasUsers = hasStorageKey(STORAGE_KEYS.users);
  const baseUsers = hasUsers ? safeGet(STORAGE_KEYS.users, []) : createSeedUsers();

  const savedCurrent = safeGet(STORAGE_KEYS.currentUser, '');
  const trimmedCurrent = typeof savedCurrent === 'string' ? savedCurrent.trim() : '';

  const itemOwners = items.map((it) => it?.ownerName);
  const users = mergeUniqueUsers(baseUsers, trimmedCurrent ? [trimmedCurrent] : [], itemOwners);

  const canonicalCurrent = trimmedCurrent
    ? users.find((u) => u.toLowerCase() === trimmedCurrent.toLowerCase()) || trimmedCurrent
    : '';

  // Persist initial seed users if key was missing, or if merging added missing owners/currentUser
  if (!hasUsers || (Array.isArray(baseUsers) && users.length !== baseUsers.length)) {
    safeSet(STORAGE_KEYS.users, users);
  }

  const savedSeen = safeGet(STORAGE_KEYS.seenMatches, {});
  const seenMatches = savedSeen && typeof savedSeen === 'object' ? savedSeen : {};

  return {
    items,
    users,
    currentUser: canonicalCurrent,
    seenMatches,
    toasts: [],
    demoGuide: {
      active: false,
      step: 0,
      originalUser: '',
      lostItemId: null,
      foundItemId: null,
    },
    needsNameModal: !canonicalCurrent,
  };
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_CURRENT_USER':
    case 'ADD_USER': {
      const payload = action.payload;
      if (payload && typeof payload === 'object' && Array.isArray(payload.users)) {
        return {
          ...state,
          users: payload.users,
          currentUser: payload.currentUser,
          needsNameModal: false,
        };
      }
      const name = String(payload || '').trim();
      if (!name) return state;
      const users = mergeUniqueUsers(state.users, [name]);
      const canonical = users.find((u) => u.toLowerCase() === name.toLowerCase()) || name;
      return {
        ...state,
        users,
        currentUser: canonical,
        needsNameModal: false,
      };
    }

    case 'SET_ITEMS': {
      return {
        ...state,
        items: Array.isArray(action.payload) ? action.payload : state.items,
      };
    }

    case 'ADD_ITEM': {
      return {
        ...state,
        items: [action.payload, ...state.items],
      };
    }

    case 'DELETE_ITEM': {
      const id = action.payload;
      return {
        ...state,
        items: state.items
          .filter((item) => item.id !== id)
          .map((item) =>
            item.linkedItemId === id ? { ...item, linkedItemId: null } : item
          ),
      };
    }

    case 'MARK_RECOVERED': {
      const { itemId, matchedItemId } = action.payload;
      return {
        ...state,
        items: state.items.map((item) => {
          if (item.id === itemId) {
            return {
              ...item,
              status: 'recovered',
              linkedItemId: matchedItemId || item.linkedItemId || null,
            };
          }
          if (matchedItemId && item.id === matchedItemId) {
            return {
              ...item,
              status: 'recovered',
              linkedItemId: itemId,
            };
          }
          return item;
        }),
      };
    }

    case 'MARK_MATCHES_SEEN': {
      const { userName, pairKeys } = action.payload;
      if (!userName || !Array.isArray(pairKeys) || pairKeys.length === 0) return state;
      const existing = Array.isArray(state.seenMatches[userName])
        ? state.seenMatches[userName]
        : [];
      const merged = Array.from(new Set([...existing, ...pairKeys]));
      if (merged.length === existing.length) return state;
      return {
        ...state,
        seenMatches: {
          ...state.seenMatches,
          [userName]: merged,
        },
      };
    }

    case 'ADD_TOAST': {
      return {
        ...state,
        toasts: [action.payload, ...state.toasts],
      };
    }

    case 'REMOVE_TOAST': {
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };
    }

    case 'START_DEMO': {
      return {
        ...state,
        demoGuide: {
          active: true,
          step: 1,
          originalUser: state.currentUser || DEMO_USERS[0],
          lostItemId: null,
          foundItemId: null,
        },
      };
    }

    case 'ADVANCE_DEMO': {
      return {
        ...state,
        demoGuide: {
          ...state.demoGuide,
          ...action.payload,
        },
      };
    }

    case 'CLOSE_DEMO': {
      return {
        ...state,
        demoGuide: {
          active: false,
          step: 0,
          originalUser: '',
          lostItemId: null,
          foundItemId: null,
        },
      };
    }

    case 'RESET_DEMO_DATA': {
      const freshItems = createSeedItems();
      const baseUsers = createSeedUsers();
      const currentInSeed = baseUsers.find(
        (u) => u.toLowerCase() === (state.currentUser || '').toLowerCase()
      );
      const nextCurrentUser = currentInSeed || '';
      return {
        ...state,
        items: freshItems,
        users: baseUsers,
        currentUser: nextCurrentUser,
        needsNameModal: !nextCurrentUser,
        seenMatches: {},
        demoGuide: {
          active: false,
          step: 0,
          originalUser: '',
          lostItemId: null,
          foundItemId: null,
        },
      };
    }

    case 'OPEN_NAME_MODAL': {
      return { ...state, needsNameModal: true };
    }

    case 'CLOSE_NAME_MODAL': {
      return state.currentUser ? { ...state, needsNameModal: false } : state;
    }

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, buildInitialState);
  const toastTimersRef = useRef(new Map());
  const mountedRef = useRef(false);

  const addToast = useCallback((message, tone = 'info', duration = TOAST_DURATION_MS) => {
    const id = generateId('toast');
    dispatch({ type: 'ADD_TOAST', payload: { id, message, tone, duration } });
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  // Persist users, currentUser, seenMatches
  useEffect(() => {
    safeSet(STORAGE_KEYS.users, state.users);
  }, [state.users]);

  useEffect(() => {
    if (state.currentUser) {
      safeSet(STORAGE_KEYS.currentUser, state.currentUser);
    }
  }, [state.currentUser]);

  useEffect(() => {
    safeSet(STORAGE_KEYS.seenMatches, state.seenMatches);
  }, [state.seenMatches]);

  // Persist items with quota warning toast
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const res = safeSet(STORAGE_KEYS.items, state.items);
    if (!res.ok && res.quotaExceeded) {
      addToast(
        'Browser storage is full! Try deleting old reports or uploading a smaller image.',
        'error',
        6500
      );
    }
  }, [state.items, addToast]);

  // Cross-tab localStorage sync for items
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.items && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            dispatch({ type: 'SET_ITEMS', payload: parsed });
          }
        } catch {
          // ignore malformed external update
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setCurrentUser = useCallback(
    (name) => {
      const result = persistUserSelection(state.users, name);
      if (!result) return;
      dispatch({ type: 'SET_CURRENT_USER', payload: result });
      addToast(`Switched to ${result.currentUser}`, 'info');
    },
    [state.users, addToast]
  );

  const addUser = useCallback(
    (name) => {
      const result = persistUserSelection(state.users, name);
      if (!result) return;
      dispatch({ type: 'ADD_USER', payload: result });
      addToast(`User ${result.currentUser} added`, 'success');
    },
    [state.users, addToast]
  );

  const addItem = useCallback(
    (itemData) => {
      const newItem = {
        ...itemData,
        id: generateId('item'),
        status: 'active',
        linkedItemId: null,
        createdAt: new Date().toISOString(),
      };
      // Check quota proactively by attempting to save the next array
      const nextItems = [newItem, ...state.items];
      const saveResult = safeSet(STORAGE_KEYS.items, nextItems);
      if (!saveResult.ok && saveResult.quotaExceeded) {
        // Retry without the image if one was attached
        if (newItem.image) {
          addToast(
            'Storage is nearly full — report saved without the photo. Delete old items to free space.',
            'warning',
            6500
          );
          const itemWithoutImg = { ...newItem, image: '' };
          safeSet(STORAGE_KEYS.items, [itemWithoutImg, ...state.items]);
          dispatch({ type: 'ADD_ITEM', payload: itemWithoutImg });
          return itemWithoutImg;
        }
        addToast('Browser storage is full. Please delete old reports and try again.', 'error', 6500);
        return null;
      }

      dispatch({ type: 'ADD_ITEM', payload: newItem });
      addToast(
        `${newItem.type === 'lost' ? 'Lost' : 'Found'} report posted!`,
        'success'
      );
      return newItem;
    },
    [state.items, addToast]
  );

  const deleteItem = useCallback(
    (id) => {
      dispatch({ type: 'DELETE_ITEM', payload: id });
      addToast('Report deleted.', 'info');
    },
    [addToast]
  );

  const markRecovered = useCallback(
    (itemId, matchedItemId = null) => {
      dispatch({ type: 'MARK_RECOVERED', payload: { itemId, matchedItemId } });
      addToast(
        matchedItemId
          ? 'Awesome! Both matched items marked as recovered.'
          : 'Item marked as recovered.',
        'success'
      );
    },
    [addToast]
  );

  const markMatchesSeen = useCallback((userName, itemId, matchedIds) => {
    if (!userName || !itemId || !Array.isArray(matchedIds) || matchedIds.length === 0) return;
    const pairKeys = matchedIds.map((mId) => getPairKey(itemId, mId));
    dispatch({ type: 'MARK_MATCHES_SEEN', payload: { userName, pairKeys } });
  }, []);

  const isMatchSeen = useCallback(
    (userName, itemId, otherId) => {
      if (!userName || !itemId || !otherId) return true;
      const list = state.seenMatches[userName];
      if (!Array.isArray(list)) return false;
      return list.includes(getPairKey(itemId, otherId));
    },
    [state.seenMatches]
  );

  const startDemo = useCallback(() => {
    dispatch({ type: 'START_DEMO' });
    addToast('Demo guide started. Follow Step 1 below.', 'info');
  }, [addToast]);

  const advanceDemo = useCallback((patch) => {
    dispatch({ type: 'ADVANCE_DEMO', payload: patch });
  }, []);

  const closeDemo = useCallback(() => {
    dispatch({ type: 'CLOSE_DEMO' });
  }, []);

  const resetDemoData = useCallback(() => {
    const freshItems = createSeedItems();
    const freshUsers = createSeedUsers();
    const currentInSeed = freshUsers.find(
      (u) => u.toLowerCase() === (state.currentUser || '').toLowerCase()
    );
    safeSet(STORAGE_KEYS.items, freshItems);
    safeSet(STORAGE_KEYS.users, freshUsers);
    safeSet(STORAGE_KEYS.currentUser, currentInSeed || '');
    safeSet(STORAGE_KEYS.seenMatches, {});
    dispatch({ type: 'RESET_DEMO_DATA' });
    addToast('All reports cleared.', 'success');
  }, [state.currentUser, addToast]);

  // Unique city and venue suggestions for <datalist> convergence
  const knownCities = useMemo(() => {
    const set = new Set();
    for (const item of state.items) {
      if (item.city && item.city.trim()) set.add(item.city.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [state.items]);

  const venuesByCity = useMemo(() => {
    const map = new Map();
    for (const item of state.items) {
      const cityKey = (item.city || '').trim().toLowerCase();
      const venue = (item.venue || '').trim();
      if (!cityKey || !venue) continue;
      if (!map.has(cityKey)) map.set(cityKey, new Set());
      map.get(cityKey).add(venue);
    }
    const obj = {};
    for (const [k, v] of map.entries()) {
      obj[k] = Array.from(v).sort((a, b) => a.localeCompare(b));
    }
    return obj;
  }, [state.items]);

  const value = useMemo(
    () => ({
      ...state,
      knownCities,
      venuesByCity,
      setCurrentUser,
      addUser,
      addItem,
      deleteItem,
      markRecovered,
      markMatchesSeen,
      isMatchSeen,
      addToast,
      removeToast,
      startDemo,
      advanceDemo,
      closeDemo,
      resetDemoData,
    }),
    [
      state,
      knownCities,
      venuesByCity,
      setCurrentUser,
      addUser,
      addItem,
      deleteItem,
      markRecovered,
      markMatchesSeen,
      isMatchSeen,
      addToast,
      removeToast,
      startDemo,
      advanceDemo,
      closeDemo,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
