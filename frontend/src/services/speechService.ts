/**
 * Browser-native SpeechSynthesis + SpeechRecognition + Web Audio Cue service.
 * Requires ZERO external paid API keys and degrades gracefully when mic/TTS is unavailable.
 */

export interface SpeechListenResult {
  transcript: string;
  confidence: number;
}

class SpeechService {
  private lastSpokenText = '';
  private lastSpokenLang = 'en-IN';
  private lastSlowMode = false;

  isTtsSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  isSttSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  speak(text: string, bcp47 = 'en-IN', slow = false): void {
    this.lastSpokenText = text;
    this.lastSpokenLang = bcp47;
    this.lastSlowMode = slow;

    if (!this.isTtsSupported() || !text.trim()) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      utterance.rate = slow ? 0.72 : 0.96;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = bcp47.split('-')[0].toLowerCase();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matched) {
        utterance.voice = matched;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore browser speech synthesis exceptions silently so UI never blocks
    }
  }

  repeatLast(): void {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText, this.lastSpokenLang, this.lastSlowMode);
    }
  }

  stopSpeaking(): void {
    if (this.isTtsSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // no-op
      }
    }
  }

  playTone(type: 'success' | 'error' | 'sos'): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.36);
      } else if (type === 'error') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, ctx.currentTime);
        osc.frequency.setValueAtTime(210, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(740, ctx.currentTime);
        osc.frequency.setValueAtTime(560, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.46);
      }
    } catch {
      // Ignore AudioContext restriction before user gesture
    }
  }

  listenOnce(bcp47 = 'en-IN', timeoutMs = 8000): Promise<SpeechListenResult> {
    return new Promise((resolve, reject) => {
      if (!this.isSttSupported()) {
        reject(new Error('SPEECH_UNSUPPORTED'));
        return;
      }
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Rec) {
        reject(new Error('SPEECH_UNSUPPORTED'));
        return;
      }

      const recognition = new Rec();
      recognition.lang = bcp47;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            recognition.stop();
          } catch {
            // no-op
          }
          reject(new Error('SPEECH_TIMEOUT'));
        }
      }, timeoutMs);

      recognition.onresult = (event: SpeechRecognitionResultEventLike) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        const first = event.results?.[0]?.[0];
        if (first?.transcript) {
          resolve({ transcript: first.transcript.trim(), confidence: first.confidence ?? 0.7 });
        } else {
          reject(new Error('SPEECH_EMPTY'));
        }
      };

      recognition.onerror = (ev: { error?: string }) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error(ev?.error || 'SPEECH_ERROR'));
      };

      try {
        recognition.start();
      } catch (err) {
        settled = true;
        window.clearTimeout(timer);
        reject(err);
      }
    });
  }
}

interface SpeechRecognitionResultEventLike {
  results?: ArrayLike<ArrayLike<{ transcript: string; confidence?: number }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

export const speechService = new SpeechService();
