import '@testing-library/jest-dom';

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
