import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';

// Node 22+ exposes a broken/incomplete native `localStorage` that overrides jsdom's
// fully-functional implementation. Replace it with a real in-memory Storage stub.
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
  key(index: number): string | null {
    return [...this.store.keys()][index] ?? null;
  }
  get length(): number {
    return this.store.size;
  }
}

const memoryStorage = new MemoryStorage();
Object.defineProperty(window, 'localStorage', {
  value: memoryStorage,
  writable: true,
  configurable: true,
});
// Reset state before each test so tests are isolated
beforeEach(() => memoryStorage.clear());
