class MemoryStorage {
  private store: Record<string, string> = {};

  getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }

  clear(): void {
    this.store = {};
  }
}

let storage: Storage;
try {
  const testKey = '__storage_test__';
  window.localStorage.setItem(testKey, testKey);
  window.localStorage.removeItem(testKey);
  storage = window.localStorage;
} catch (e) {
  console.warn('[Storage] localStorage is restricted or blocked in this environment. Falling back to memory storage.', e);
  storage = new MemoryStorage() as any as Storage;
}

export const safeStorage = storage;
