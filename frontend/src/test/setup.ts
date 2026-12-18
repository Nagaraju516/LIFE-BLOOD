import '@testing-library/jest-dom';

const createMemoryStorage = (): Storage => {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
};

const memStorage = createMemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { value: memStorage, writable: true, configurable: true });
Object.defineProperty(window, 'localStorage', { value: memStorage, writable: true, configurable: true });

Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  value: {
    speak: () => {},
    cancel: () => {},
    getVoices: () => [],
  },
});

if (typeof window.SpeechSynthesisUtterance === 'undefined') {
  (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance = class {
    text = '';
    lang = 'en-IN';
    rate = 1;
    pitch = 1;
    constructor(text = '') {
      this.text = text;
    }
  };
}
