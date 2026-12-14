import { useEffect, useSyncExternalStore } from 'react';

/** Reads and parses a JSON value; `undefined` when it is missing, unreadable or not valid JSON. */
export function readLocalStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

// Keys whose last write failed. Kept outside React, like the storage itself;
// components subscribe to it with useSyncExternalStore.
const failedKeys = new Set<string>();
const listeners = new Set<() => void>();

function markWrite(key: string, failed: boolean) {
  if (failedKeys.has(key) === failed) {
    return;
  }
  if (failed) {
    failedKeys.add(key);
  } else {
    failedKeys.delete(key);
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Keeps `value` saved in localStorage under `key` whenever it changes.
 * Returns `true` while the last write failed (storage full or blocked), so the UI can warn the user.
 */
export function useLocalStorage<T>(key: string, value: T): boolean {
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      markWrite(key, false);
    } catch {
      markWrite(key, true);
    }
  }, [key, value]);

  return useSyncExternalStore(subscribe, () => failedKeys.has(key));
}
