'use client';

import { useCallback, useSyncExternalStore } from 'react';

export function triggerHaptic(pattern: number | number[] = 12) {
  if (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'vibrate' in navigator
  ) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore haptic errors on unsupported browsers
    }
  }
}

const snapshotCache = new Map<string, { raw: string | null; parsed: unknown }>();
const listeners = new Map<string, Set<() => void>>();

function subscribeKey(key: string, callback: () => void) {
  let keyListeners = listeners.get(key);
  if (!keyListeners) {
    keyListeners = new Set();
    listeners.set(key, keyListeners);
  }
  keyListeners.add(callback);

  const handleStorage = (e: StorageEvent) => {
    if (e.key === key) callback();
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    keyListeners?.delete(callback);
    window.removeEventListener('storage', handleStorage);
  };
}

function notifyKey(key: string) {
  listeners.get(key)?.forEach((cb) => cb());
}

const subscribeNoop = () => () => {};

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const value = useSyncExternalStore(
    useCallback((cb) => subscribeKey(key, cb), [key]),
    () => {
      try {
        const raw = window.localStorage.getItem(key);
        const cached = snapshotCache.get(key);
        if (cached && cached.raw === raw) {
          return cached.parsed as T;
        }
        const parsed = raw !== null ? (JSON.parse(raw) as T) : initialValue;
        snapshotCache.set(key, { raw, parsed });
        return parsed;
      } catch {
        return initialValue;
      }
    },
    () => initialValue
  );

  const setStoredValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      try {
        const raw = window.localStorage.getItem(key);
        const current = raw !== null ? (JSON.parse(raw) as T) : initialValue;
        const next = updater instanceof Function ? updater(current) : updater;
        const nextRaw = JSON.stringify(next);
        window.localStorage.setItem(key, nextRaw);
        snapshotCache.set(key, { raw: nextRaw, parsed: next });
        notifyKey(key);
      } catch {
        // Ignore storage quota or parse errors
      }
    },
    [key, initialValue]
  );

  return [value, setStoredValue, hydrated] as const;
}

export function formatConsultationsWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} консультация`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${count} консультации`;
  }
  return `${count} консультаций`;
}
