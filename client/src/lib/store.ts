import { useSyncExternalStore } from "react";

function createStore(key: string, max = Infinity) {
  let value: string[] | null = null;
  const listeners = new Set<() => void>();
  const load = (): string[] => {
    if (value) return value;
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      value = Array.isArray(parsed) ? parsed : [];
    } catch {
      value = [];
    }
    return value!;
  };
  const write = (next: string[]) => {
    value = next.slice(0, max);
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
    listeners.forEach(l => l());
  };
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        value = null;
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  };
  return {
    use: () => useSyncExternalStore(subscribe, load, load),
    has: (s: string) => load().includes(s),
    toggle: (s: string) => write(load().includes(s) ? load().filter(x => x !== s) : [...load(), s]),
    add: (s: string) => {
      if (!load().includes(s)) write([...load(), s]);
    },
    remove: (s: string) => write(load().filter(x => x !== s)),
    clear: () => write([]),
    max,
  };
}

export const favStore = createStore("dex-favs");
export const compareStore = createStore("dex-compare", 4);

export const useFav = favStore.use;
export const useCompare = compareStore.use;
