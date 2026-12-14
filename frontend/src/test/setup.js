import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

function crearStorageMemoria() {
  const store = new Map();
  return {
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key) {
      return store.has(String(key)) ? store.get(String(key)) : null;
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
    removeItem(key) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
  };
}

if (typeof globalThis.localStorage?.getItem !== "function") {
  const memoriaLocal = crearStorageMemoria();
  Object.defineProperty(globalThis, "localStorage", {
    value: memoriaLocal,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, "localStorage", {
    value: memoriaLocal,
    configurable: true,
    writable: true,
  });
}

if (typeof globalThis.sessionStorage?.getItem !== "function") {
  const memoriaSession = crearStorageMemoria();
  Object.defineProperty(globalThis, "sessionStorage", {
    value: memoriaSession,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, "sessionStorage", {
    value: memoriaSession,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});
